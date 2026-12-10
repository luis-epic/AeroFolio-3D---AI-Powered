import { HERO_MEDIA } from '../config/constants';

// Browsers only allow audible playback when it is started synchronously inside
// a user gesture. React effects run too late for Safari and iOS, so the click
// handler reaches the hero <video> through this module instead.
let element: HTMLVideoElement | null = null;
const fullVideoBlobCache = new Map<string, string>();
const fullVideoInflight = new Map<string, Promise<string>>();

const VOLUME_STORAGE_KEY = 'aerofolio_hero_volume_v1';
export const DEFAULT_HERO_VOLUME = 0.2; // 20% UI slider default

const clamp01 = (v: number): number => Math.min(1, Math.max(0, Number.isFinite(v) ? v : DEFAULT_HERO_VOLUME));

/**
 * Downloads 100% of a video file into an in-memory Blob URL before playback starts,
 * streaming byte progress to `onProgress` (0..100). Reuses cached Blob URLs instantly.
 */
export async function loadFullHeroVideoBlob(
  url: string,
  onProgress?: (pct: number) => void
): Promise<string> {
  const cached = fullVideoBlobCache.get(url);
  if (cached) {
    onProgress?.(100);
    return cached;
  }

  const inflight = fullVideoInflight.get(url);
  if (inflight) {
    const resolved = await inflight;
    onProgress?.(100);
    return resolved;
  }

  const task = (async () => {
    const fetchOpts: RequestInit & { priority?: 'high' | 'low' | 'auto' } = {
      credentials: 'same-origin',
      priority: 'high',
    };
    const response = await fetch(url, fetchOpts);
    if (!response.ok) {
      throw new Error(`Failed to fetch hero video (${response.status})`);
    }

    const totalHeader = Number(response.headers.get('content-length') || 0);
    const reader = response.body?.getReader();

    if (!reader) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      fullVideoBlobCache.set(url, blobUrl);
      onProgress?.(100);
      return blobUrl;
    }

    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        const copy = new Uint8Array(new ArrayBuffer(value.byteLength));
        copy.set(value);
        chunks.push(copy);
        received += value.byteLength;
        if (totalHeader > 0) {
          onProgress?.(Math.min(98, Math.round((received / totalHeader) * 98)));
        }
      }
    }

    const blob = new Blob(chunks, { type: response.headers.get('content-type') || 'video/mp4' });
    const blobUrl = URL.createObjectURL(blob);
    fullVideoBlobCache.set(url, blobUrl);
    onProgress?.(100);
    return blobUrl;
  })();

  fullVideoInflight.set(url, task);
  try {
    return await task;
  } finally {
    fullVideoInflight.delete(url);
  }
}

/**
 * Perceptual curve mapping UI slider [0..1] to HTMLMediaElement.volume [0..1]
 * so low/mid percentages feel gentle and controllable instead of blasting loudly.
 */
export const toMediaVolume = (uiVolume: number): number => {
  const clamped = clamp01(uiVolume);
  if (clamped <= 0) return 0;
  return Math.pow(clamped, 1.55);
};

export const loadHeroVolume = (): number => {
  if (typeof window === 'undefined') return DEFAULT_HERO_VOLUME;
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return DEFAULT_HERO_VOLUME;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? clamp01(parsed) : DEFAULT_HERO_VOLUME;
  } catch {
    return DEFAULT_HERO_VOLUME;
  }
};

let currentUiVolume = loadHeroVolume();

export const getHeroVolume = (): number => currentUiVolume;

export const getEffectiveHeroMediaVolume = (): number => toMediaVolume(currentUiVolume);

export const setHeroVolume = (uiVolume: number): number => {
  currentUiVolume = clamp01(uiVolume);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(currentUiVolume));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }
  if (element) {
    element.volume = toMediaVolume(currentUiVolume);
  }
  return currentUiVolume;
};

type HeroVideoListener = (video: HTMLVideoElement | null) => void;
const heroVideoListeners = new Set<HeroVideoListener>();
let heroDubMutingVideo = false;

export const isHeroDubMutingVideo = (): boolean => heroDubMutingVideo;

export const setHeroDubMutingVideo = (active: boolean): void => {
  heroDubMutingVideo = active;
  if (element) {
    if (active) {
      element.muted = true;
    }
  }
};

export const subscribeHeroVideoElement = (cb: HeroVideoListener): (() => void) => {
  heroVideoListeners.add(cb);
  cb(element);
  return () => {
    heroVideoListeners.delete(cb);
  };
};

export const hasHeroVideo = (): boolean => element !== null;

export const isHeroAudioAudible = (): boolean =>
  Boolean(element && !element.paused && ((!element.muted && element.volume > 0) || heroDubMutingVideo));

export const attachHeroVideo = (video: HTMLVideoElement): (() => void) => {
  video.volume = getEffectiveHeroMediaVolume();
  element = video;
  heroVideoListeners.forEach((cb) => cb(element));
  return () => {
    if (element === video) {
      element = null;
      heroDubMutingVideo = false;
      heroVideoListeners.forEach((cb) => cb(null));
    }
  };
};

// All hero encodes (mobile, desktop, HD) now carry full AAC audio tracks,
// so keep the loaded in-memory Blob or clip intact instead of interrupting playback.
export const switchToFullClip = (video: HTMLVideoElement): void => {
  if (video.dataset.clip === 'full') return;
  video.dataset.clip = 'full';
  if (video.src) return;
  video.src = video.dataset.hd === 'true' ? HERO_MEDIA.mp4Hd : HERO_MEDIA.mp4;
};

export const playHeroWithSound = (): boolean => {
  if (!element) return false;
  switchToFullClip(element);
  if (!element.paused) {
    element.pause();
  }
  element.volume = getEffectiveHeroMediaVolume();
  element.muted = currentUiVolume <= 0 || heroDubMutingVideo;
  element.loop = false;
  element.currentTime = 0;
  // A refusal is handled by the component that owns the element.
  element.play().catch(() => undefined);
  return true;
};

/**
 * Unmutes and resumes playback at current timestamp (or restarts if ended)
 * when the user adjusts the volume slider directly.
 */
export const unmuteHeroInPlace = (): boolean => {
  if (!element) return false;
  switchToFullClip(element);
  element.volume = getEffectiveHeroMediaVolume();
  element.muted = currentUiVolume <= 0 || heroDubMutingVideo;
  if (element.ended) {
    element.currentTime = 0;
  }
  if (element.paused) {
    element.play().catch(() => undefined);
  }
  return true;
};
