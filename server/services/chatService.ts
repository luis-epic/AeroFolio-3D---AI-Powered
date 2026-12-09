import { ThinkingLevel } from '@google/genai';
import type { Language } from '../../src/types/index.ts';
import type { GeminiClientProvider } from '../ai/geminiClient.ts';
import {
  buildSystemInstruction,
  normalizeConversationContents,
  sanitizeHistory,
} from '../ai/promptBuilder.ts';
import { getErrorStatus, isRetryableGeminiError, withRetry } from '../ai/resilience.ts';
import { AI_MODELS, isLanguage, LIMITS, LOCALIZED_MESSAGES } from '../config.ts';
import type { RateLimiter } from '../infra/rateLimiter.ts';

export interface ChatRequestInput {
  prompt?: unknown;
  language?: unknown;
  knowledgeMode?: unknown;
  history?: unknown;
}

export type ChatServiceResult =
  | { ok: true; status: 200; text: string }
  | { ok: false; status: number; error: string; retryAfter?: number };

export class ChatService {
  private readonly clients: GeminiClientProvider;
  private readonly rateLimiter: RateLimiter;

  constructor(clients: GeminiClientProvider, rateLimiter: RateLimiter) {
    this.clients = clients;
    this.rateLimiter = rateLimiter;
  }

  async execute(input: ChatRequestInput, clientIp: string): Promise<ChatServiceResult> {
    const language: Language = isLanguage(input?.language) ? input.language : 'es';
    const knowledgeMode = typeof input?.knowledgeMode === 'boolean' ? input.knowledgeMode : true;
    const copy = LOCALIZED_MESSAGES[language];

    if (typeof input?.prompt !== 'string') {
      return { ok: false, status: 400, error: "Field 'prompt' must be a string." };
    }

    const prompt = input.prompt.trim();
    if (!prompt) {
      return { ok: false, status: 400, error: "Field 'prompt' must not be empty." };
    }
    if (prompt.length > LIMITS.maxPromptLength) {
      return {
        ok: false,
        status: 413,
        error: `Field 'prompt' exceeds ${LIMITS.maxPromptLength} characters.`,
      };
    }

    const limit = this.rateLimiter.check(`chat:${clientIp}`, LIMITS.maxChatPerMin);
    if (!limit.allowed) {
      return { ok: false, status: 429, error: copy.rateLimit, retryAfter: limit.retryAfter };
    }

    const ai = this.clients.getChatClient();
    if (!ai) {
      return { ok: false, status: 503, error: copy.unavailable };
    }

    const safeHistory = sanitizeHistory(input.history);
    const contents = normalizeConversationContents(safeHistory, prompt);
    const systemInstruction = buildSystemInstruction(language, knowledgeMode);

    try {
      let response;
      try {
        response = await withRetry(
          () =>
            ai.models.generateContent({
              model: AI_MODELS.chat,
              contents,
              config: {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
          2,
          550
        );
      } catch (primaryErr) {
        if (!isRetryableGeminiError(primaryErr)) throw primaryErr;
        console.warn(
          `[api/chat] ${AI_MODELS.chat} unavailable (${getErrorStatus(primaryErr) ?? 'transient'}), falling back to ${AI_MODELS.chatFallback}`
        );
        response = await withRetry(
          () =>
            ai.models.generateContent({
              model: AI_MODELS.chatFallback,
              contents,
              config: { systemInstruction },
            }),
          2,
          450
        );
      }

      const reply = (response.text ?? '').trim();
      return { ok: true, status: 200, text: reply || copy.empty };
    } catch (error) {
      const status = getErrorStatus(error);
      console.error('[api/chat] Gemini request failed:', status ?? '', error);
      return {
        ok: false,
        status: status === 429 ? 429 : 502,
        error: status === 429 ? copy.rateLimit : copy.error,
      };
    }
  }
}
