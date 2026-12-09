import * as THREE from 'three';
import { CUSTOM_GALLERY_ARTWORKS } from '../data/galleryArtworks';

const textureCache = new Map<string, THREE.Texture>();
const settledUrls = new Set<string>();
const listeners = new Set<(loaded: number, total: number, ready: boolean) => void>();

let preloadStarted = false;
let currentAnisotropy = 8;

const ALL_ARTWORK_URLS = Array.from(new Set(CUSTOM_GALLERY_ARTWORKS.map((art) => art.imageUrl)));

function configureTexture(tex: THREE.Texture, maxAnisotropy: number): void {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
}

function notifyListeners(): void {
  const { loaded, total, ready } = getGalleryTextureProgress();
  listeners.forEach((cb) => cb(loaded, total, ready));
}

export function getGalleryTextureProgress(): { loaded: number; total: number; ready: boolean } {
  const total = ALL_ARTWORK_URLS.length;
  const loaded = settledUrls.size;
  return { loaded, total, ready: loaded >= total };
}

export function subscribeGalleryTextureProgress(
  cb: (loaded: number, total: number, ready: boolean) => void
): () => void {
  listeners.add(cb);
  const { loaded, total, ready } = getGalleryTextureProgress();
  cb(loaded, total, ready);
  return () => {
    listeners.delete(cb);
  };
}

/**
 * Starts parallel download + off-main-thread decode (`img.decode()`) for all 17 gallery
 * painting WebP textures so every painting is ready before the loading curtain lifts.
 */
export function preloadAllGalleryTextures(maxAnisotropy = 8): void {
  currentAnisotropy = Math.max(currentAnisotropy, maxAnisotropy);

  if (preloadStarted || typeof window === 'undefined') {
    if (maxAnisotropy > 0) {
      textureCache.forEach((tex) => {
        if (tex.anisotropy !== currentAnisotropy) {
          tex.anisotropy = currentAnisotropy;
          tex.needsUpdate = true;
        }
      });
    }
    return;
  }

  preloadStarted = true;

  const CONCURRENCY = 4;
  let nextIndex = 0;

  const loadNext = () => {
    if (nextIndex >= ALL_ARTWORK_URLS.length) return;
    const url = ALL_ARTWORK_URLS[nextIndex++];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    const finishSuccess = () => {
      if (!textureCache.has(url)) {
        const tex = new THREE.Texture(img);
        configureTexture(tex, currentAnisotropy);
        textureCache.set(url, tex);
      }
      if (!settledUrls.has(url)) {
        settledUrls.add(url);
        notifyListeners();
      }
      loadNext();
    };

    const finishFailure = () => {
      if (!settledUrls.has(url)) {
        settledUrls.add(url);
        notifyListeners();
      }
      loadNext();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finishSuccess, finishSuccess);
      } else {
        finishSuccess();
      }
    };
    img.onerror = finishFailure;
    img.src = url;
  };

  for (let i = 0; i < Math.min(CONCURRENCY, ALL_ARTWORK_URLS.length); i++) {
    loadNext();
  }
}

export function getCachedGalleryTexture(
  url: string,
  maxAnisotropy?: number
): THREE.Texture | null {
  const tex = textureCache.get(url) ?? null;
  if (tex && maxAnisotropy && tex.anisotropy !== maxAnisotropy) {
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
  }
  return tex;
}

/**
 * Forces synchronous WebGL texture upload + mipmap generation while still behind
 * the loading curtain so no painting flashes blank or stutters on first reveal.
 */
export function uploadGalleryTexturesToGpu(gl: THREE.WebGLRenderer): void {
  const maxAniso = Math.min(gl.capabilities.getMaxAnisotropy(), 16);
  textureCache.forEach((tex) => {
    if (tex.anisotropy !== maxAniso) {
      tex.anisotropy = maxAniso;
      tex.needsUpdate = true;
    }
    gl.initTexture(tex);
  });
}
