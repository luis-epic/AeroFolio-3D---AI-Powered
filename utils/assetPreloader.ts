import { HERO_MEDIA } from '../constants';

const DRACO_BASE = './draco/';

let dracoWarmed = false;
let heroVideoPreloadStarted = false;
let heroVideoDeferredTimer: number | null = null;
let preloadedVideo: HTMLVideoElement | null = null;
let preloadedVideoClaimed = false;
let preloadedClipKind: 'mobile' | 'full' | null = null;
let preloadedVideoReady = false;
const videoReadyListeners = new Set<() => void>();

/**
 * Warms the browser cache for the local self-hosted Draco WASM decoder + wrapper
 * so the pre-draco-decompressor initializes immediately as soon as Scene mounts.
 */
export function prefetchDracoDecoder(): void {
  if (dracoWarmed || typeof window === 'undefined' || typeof fetch === 'undefined') return;
  dracoWarmed = true;
  void fetch(`${DRACO_BASE}draco_wasm_wrapper.js`, { credentials: 'same-origin' }).catch(() => undefined);
  void fetch(`${DRACO_BASE}draco_decoder.wasm`, { credentials: 'same-origin' }).catch(() => undefined);
}

/**
 * Starts buffering the hero video. In 3D mode this is deferred briefly so the
 * 5.4 MB MP4 does not compete for bandwidth with JS bundles, Draco WASM, and GLBs.
 */
export function prefetchHeroVideo(): void {
  if (heroVideoPreloadStarted || typeof document === 'undefined') return;
  heroVideoPreloadStarted = true;

  if (heroVideoDeferredTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(heroVideoDeferredTimer);
    heroVideoDeferredTimer = null;
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  if (prefersReduced || saveData) return;

  const useMobileClip = typeof window !== 'undefined' && window.innerWidth < 768;
  const clipKind: 'mobile' | 'full' = useMobileClip ? 'mobile' : 'full';
  const el = document.createElement('video');
  el.dataset.clip = clipKind;
  el.src = useMobileClip ? HERO_MEDIA.mp4Mobile : HERO_MEDIA.mp4;
  el.crossOrigin = 'anonymous';
  el.muted = true;
  el.loop = false;
  el.playsInline = true;
  el.preload = 'auto';

  const markReady = () => {
    preloadedVideoReady = true;
    videoReadyListeners.forEach((cb) => cb());
    videoReadyListeners.clear();
  };

  el.addEventListener('loadeddata', markReady, { once: true });
  el.addEventListener('canplay', markReady, { once: true });
  el.addEventListener('error', markReady, { once: true });
  el.load();

  preloadedVideo = el;
  preloadedClipKind = clipKind;
  preloadedVideoClaimed = false;
}

/**
 * Hands over the pre-buffered hero <video> element to HoloVideo so playback and
 * VideoTexture creation happen immediately without a second download.
 */
export function claimPreloadedHeroVideo(expectedKind: 'mobile' | 'full'): {
  element: HTMLVideoElement;
  alreadyReady: boolean;
} | null {
  if (!preloadedVideo || preloadedVideoClaimed || preloadedClipKind !== expectedKind) {
    return null;
  }
  preloadedVideoClaimed = true;
  const element = preloadedVideo;
  const alreadyReady = preloadedVideoReady || element.readyState >= 2;
  preloadedVideo = null;
  return { element, alreadyReady };
}

/**
 * Prioritizes critical 3D decoder assets at boot and defers the 5.4 MB hero video
 * until initial GLB/JS requests are underway, avoiding bandwidth contention.
 */
export function startEarlyAssetPreload(liteMode: boolean): void {
  if (liteMode) {
    prefetchHeroVideo();
    return;
  }
  prefetchDracoDecoder();

  if (typeof window !== 'undefined' && !heroVideoPreloadStarted && heroVideoDeferredTimer === null) {
    heroVideoDeferredTimer = window.setTimeout(() => {
      heroVideoDeferredTimer = null;
      prefetchHeroVideo();
    }, 1200);
  }
}
