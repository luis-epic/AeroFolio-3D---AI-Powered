import { createGeminiClientProvider } from './ai/geminiClient.ts';
import { LIMITS } from './config.ts';
import { BoundedLruCache } from './infra/lruCache.ts';
import { InMemoryRateLimiter } from './infra/rateLimiter.ts';
import { ChatService } from './services/chatService.ts';
import { TtsService } from './services/ttsService.ts';

/**
 * Backend composition root shared by both Express (`server.ts`) and serverless
 * handlers (`api/chat.ts`, `api/tts.ts`), ensuring identical behavior across runtimes.
 */
const geminiClients = createGeminiClientProvider();
const rateLimiter = new InMemoryRateLimiter(LIMITS.rateWindowMs);
const ttsAudioCache = new BoundedLruCache<string, Buffer>(LIMITS.maxTtsCacheEntries);

export const chatService = new ChatService(geminiClients, rateLimiter);
export const ttsService = new TtsService(geminiClients, rateLimiter, ttsAudioCache);
