/**
 * Client-side AI & Voice service.
 *
 * All Gemini chat and neural text-to-speech calls are proxied through server-side
 * `/api/chat` and `/api/tts` endpoints so credentials stay on the server.
 */

import type { ConversationTurn, Language } from '../types';

export type { ConversationTurn, Language };

export class AIUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIUnavailableError';
  }
}

const FALLBACK_ERROR: Record<Language, string> = {
  en: 'I encountered a brief issue preparing your response. Please try again in a moment.',
  es: 'Hubo un inconveniente breve al preparar su respuesta. Por favor, intente de nuevo en un momento.',
  zh: '准备回复时遇到了一点临时问题，请稍后再试。',
};

const NETWORK_ERROR: Record<Language, string> = {
  en: 'I could not reach the assistant service right now. Please check your connection and try again.',
  es: 'No fue posible conectar con el servicio del asistente en este momento. Por favor, verifique su conexión e intente nuevamente.',
  zh: '目前暂时无法连接到助手服务，请检查网络后重试。',
};

const REQUEST_TIMEOUT_MS = 30_000;
const TTS_TIMEOUT_MS = 25_000;

const clientTtsCache = new Map<string, Blob>();
const MAX_CLIENT_TTS_CACHE = 16;

function cacheSpeechBlob(key: string, blob: Blob): void {
  if (clientTtsCache.size >= MAX_CLIENT_TTS_CACHE) {
    const oldest = clientTtsCache.keys().next().value;
    if (oldest) clientTtsCache.delete(oldest);
  }
  clientTtsCache.set(key, blob);
}

/**
 * Sends a prompt (with optional recent conversation history) to the server-side
 * Gemini 4 assistant endpoint.
 */
export const generateAIResponse = async (
  prompt: string,
  language: Language = 'es',
  knowledgeMode: boolean = true,
  history: ConversationTurn[] = []
): Promise<string> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        language,
        knowledgeMode,
        history: history.slice(-6),
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as { text?: string; error?: string } | null;

    if (!response.ok) {
      // Only fall back to local curated notes when static hosting has no /api route (404)
      if (response.status === 404 && knowledgeMode) {
        const { queryKnowledgeVault } = await import('../data/knowledgeVault');
        const vaultAnswer = queryKnowledgeVault(prompt, language);
        if (vaultAnswer) return vaultAnswer;
      }
      return data?.error || FALLBACK_ERROR[language];
    }

    return data?.text || FALLBACK_ERROR[language];
  } catch {
    if (knowledgeMode) {
      const { queryKnowledgeVault } = await import('../data/knowledgeVault');
      const vaultAnswer = queryKnowledgeVault(prompt, language);
      if (vaultAnswer) return vaultAnswer;
    }
    return NETWORK_ERROR[language];
  } finally {
    window.clearTimeout(timeout);
  }
};

/**
 * Synthesizes formal male neural speech (WAV) via server-side Gemini 3.8 TTS.
 * Caches returned audio Blobs per message so replays are instantaneous.
 */
export const synthesizeAssistantSpeech = async (
  text: string,
  language: Language = 'es',
  externalSignal?: AbortSignal
): Promise<Blob> => {
  const trimmed = text.trim();
  const cacheKey = `${language}:${trimmed}`;
  const cached = clientTtsCache.get(cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeout = window.setTimeout(() => controller.abort(), TTS_TIMEOUT_MS);

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed, language }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AIUnavailableError(`TTS request failed (${response.status})`);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new AIUnavailableError('Empty TTS audio response');
    }

    cacheSpeechBlob(cacheKey, blob);
    return blob;
  } finally {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
};
