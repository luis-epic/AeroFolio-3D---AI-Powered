import { HERO_DIALOGUE_SCRIPT } from '../data/heroDialogue';
import type { Language } from '../types';

const dubUrlCache = new Map<Language, string>();
const dubInflight = new Map<Language, Promise<string | null>>();

/**
 * Fetches and caches the neural male voice dub (English or Mandarin Chinese)
 * from `/api/tts` so the hero presentation speaks in the visitor's active language.
 * Returns `null` for Spanish (uses native video audio) or if TTS is unavailable.
 */
export async function preloadHeroDub(language: Language): Promise<string | null> {
  if (language === 'es' || typeof window === 'undefined') return null;

  const cached = dubUrlCache.get(language);
  if (cached) return cached;

  const inflight = dubInflight.get(language);
  if (inflight) return inflight;

  const task = (async (): Promise<string | null> => {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: HERO_DIALOGUE_SCRIPT[language],
          language,
          mode: 'hero-dub',
        }),
      });
      if (!response.ok) return null;
      const blob = await response.blob();
      if (!blob || blob.size === 0) return null;
      const blobUrl = URL.createObjectURL(blob);
      dubUrlCache.set(language, blobUrl);
      return blobUrl;
    } catch {
      return null;
    }
  })();

  dubInflight.set(language, task);
  try {
    return await task;
  } finally {
    dubInflight.delete(language);
  }
}

export function getCachedHeroDubUrl(language: Language): string | null {
  if (language === 'es') return null;
  return dubUrlCache.get(language) ?? null;
}
