import type { Language } from '../../src/types/index.ts';
import type { GeminiClientProvider } from '../ai/geminiClient.ts';
import { sanitizeForSpeech } from '../ai/promptBuilder.ts';
import { getErrorStatus, isRetryableGeminiError, withRetry } from '../ai/resilience.ts';
import { AI_MODELS, isLanguage, LIMITS, LOCALIZED_MESSAGES, VOICE_CONFIG } from '../config.ts';
import type { KeyValueCache } from '../infra/lruCache.ts';
import type { RateLimiter } from '../infra/rateLimiter.ts';

export type TtsVoiceMode = 'assistant' | 'hero-dub';

export interface TtsRequestInput {
  text?: unknown;
  language?: unknown;
  mode?: unknown;
}

export type TtsServiceResult =
  | { ok: true; status: 200; audio: Buffer; contentType: 'audio/wav' }
  | { ok: false; status: number; error: string; retryAfter?: number };

export class TtsService {
  private readonly clients: GeminiClientProvider;
  private readonly rateLimiter: RateLimiter;
  private readonly cache: KeyValueCache<string, Buffer>;

  constructor(
    clients: GeminiClientProvider,
    rateLimiter: RateLimiter,
    cache: KeyValueCache<string, Buffer>
  ) {
    this.clients = clients;
    this.rateLimiter = rateLimiter;
    this.cache = cache;
  }

  async synthesize(input: TtsRequestInput, clientIp: string): Promise<TtsServiceResult> {
    const language: Language = isLanguage(input?.language) ? input.language : 'es';
    const mode: TtsVoiceMode = input?.mode === 'hero-dub' ? 'hero-dub' : 'assistant';
    const copy = LOCALIZED_MESSAGES[language];

    if (typeof input?.text !== 'string') {
      return { ok: false, status: 400, error: "Field 'text' must be a string." };
    }

    const cleaned = sanitizeForSpeech(input.text);
    if (!cleaned) {
      return { ok: false, status: 400, error: "Field 'text' must not be empty." };
    }

    const cacheKey = `${mode}:${language}:${VOICE_CONFIG.maleVoiceName}:${cleaned}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return { ok: true, status: 200, audio: cached, contentType: 'audio/wav' };
    }

    const limit = this.rateLimiter.check(`tts:${clientIp}`, LIMITS.maxTtsPerMin);
    if (!limit.allowed) {
      return { ok: false, status: 429, error: copy.rateLimit, retryAfter: limit.retryAfter };
    }

    const ttsAi = this.clients.getTtsClient();
    if (!ttsAi) {
      return { ok: false, status: 503, error: copy.unavailable };
    }

    const voiceStyle =
      mode === 'hero-dub'
        ? VOICE_CONFIG.heroDubStyleByLanguage[language]
        : VOICE_CONFIG.styleByLanguage[language];

    const requestModel = (model: string) =>
      ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleaned,
                speechMetadata: {
                  style: voiceStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: VOICE_CONFIG.maleVoiceName },
            },
          },
        },
      });

    const extractBase64Audio = (
      resp: Awaited<ReturnType<typeof requestModel>>
    ): string | undefined => {
      const parts = resp.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        if (part.inlineData?.data) return part.inlineData.data;
      }
      return undefined;
    };

    try {
      let base64Audio: string | undefined;
      try {
        const response = await withRetry(() => requestModel(AI_MODELS.tts), 2, 550);
        base64Audio = extractBase64Audio(response);
      } catch (primaryErr) {
        if (!isRetryableGeminiError(primaryErr)) throw primaryErr;
        console.warn(
          `[api/tts] ${AI_MODELS.tts} unavailable (${getErrorStatus(primaryErr) ?? 'transient'}), falling back to ${AI_MODELS.ttsFallback}`
        );
      }

      if (!base64Audio) {
        const fallbackResp = await withRetry(() => requestModel(AI_MODELS.ttsFallback), 2, 450);
        base64Audio = extractBase64Audio(fallbackResp);
      }

      if (!base64Audio) {
        return { ok: false, status: 502, error: 'No audio returned by voice engine.' };
      }

      // Gemini 3.8 unary TTS returns a complete RIFF WAV file (24kHz mono 16-bit)
      const wavBuffer = Buffer.from(base64Audio, 'base64');
      this.cache.set(cacheKey, wavBuffer);

      return { ok: true, status: 200, audio: wavBuffer, contentType: 'audio/wav' };
    } catch (error) {
      const status = getErrorStatus(error);
      console.error('[api/tts] Gemini TTS request failed:', status ?? '', error);
      return {
        ok: false,
        status: status === 429 ? 429 : 502,
        error: status === 429 ? copy.rateLimit : 'Voice synthesis temporarily unavailable.',
      };
    }
  }
}
