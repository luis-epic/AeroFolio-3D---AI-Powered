import { HERO_MEDIA } from '../config/constants';
import { loadFullHeroVideoBlob } from './heroPlayer';
import { preloadAllGalleryTextures } from './galleryTexturePreloader';

const DRACO_BASE = './draco/';

let dracoWarmed = false;
let heroBlobPrefetchStarted = false;

export function getPreferredHeroVideoUrl(): string {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  return isMobile ? HERO_MEDIA.mp4Mobile : HERO_MEDIA.mp4;
}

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
 * Downloads 100% of the optimized hero MP4 into an in-memory Blob URL so both
 * HoloVideo (3D) and HeroVideo (Quick View) play smoothly with zero stalling.
 */
export function prefetchHeroVideo(): void {
  if (heroBlobPrefetchStarted || typeof window === 'undefined') return;
  heroBlobPrefetchStarted = true;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  if (prefersReduced || saveData) return;

  void loadFullHeroVideoBlob(getPreferredHeroVideoUrl()).catch(() => undefined);
}

/**
 * Starts full in-memory video Blob download first (highest priority), followed by
 * Draco WASM decoder warmup and batched gallery painting decodes in parallel so
 * every visual asset is decoded and ready before the loading curtain lifts.
 */
export function startEarlyAssetPreload(liteMode: boolean): void {
  prefetchHeroVideo();
  if (!liteMode) {
    prefetchDracoDecoder();
    preloadAllGalleryTextures();
  }
}
