import { GoogleGenAI } from '@google/genai';

export interface GeminiClientProvider {
  getChatClient(): GoogleGenAI | null;
  getTtsClient(): GoogleGenAI | null;
}

const DEFAULT_HEADERS = { 'User-Agent': 'aistudio-build' } as const;

/**
 * Lazily instantiates shared GoogleGenAI clients from server-side environment
 * credentials. The TTS client uses `v1beta` for `speechConfig` and `speechMetadata`.
 */
export function createGeminiClientProvider(
  resolveApiKey: () => string | undefined = () => process.env.GEMINI_API_KEY || process.env.API_KEY
): GeminiClientProvider {
  let sharedChatClient: GoogleGenAI | null = null;
  let sharedTtsClient: GoogleGenAI | null = null;

  return {
    getChatClient(): GoogleGenAI | null {
      const apiKey = resolveApiKey();
      if (!apiKey) return null;
      if (!sharedChatClient) {
        sharedChatClient = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { ...DEFAULT_HEADERS } },
        });
      }
      return sharedChatClient;
    },

    getTtsClient(): GoogleGenAI | null {
      const apiKey = resolveApiKey();
      if (!apiKey) return null;
      if (!sharedTtsClient) {
        sharedTtsClient = new GoogleGenAI({
          apiKey,
          apiVersion: 'v1beta',
          httpOptions: { headers: { ...DEFAULT_HEADERS } },
        });
      }
      return sharedTtsClient;
    },
  };
}
