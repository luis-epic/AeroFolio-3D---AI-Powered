import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { DRACOLoader, type GLTFLoader, type GLTFLoaderPlugin, MeshoptDecoder } from 'three-stdlib';

export const DRACO_DECODER_PATH = './draco/';

// Configure drei's global useGLTF decoder path to our self-hosted WASM decompressor.
useGLTF.setDecoderPath(DRACO_DECODER_PATH);

// Dedicated LoadingManager isolated from THREE.DefaultLoadingManager so DRACOLoader
// and GLTFLoader work never triggers React state updates during render.
export const glbLoadingManager = new THREE.LoadingManager();

let sharedDracoDecompressor: DRACOLoader | null = null;
const configuredLoaders = new WeakSet<object>();
const settledListeners = new Set<(url: string, ok: boolean) => void>();

export function subscribeGlbLoaderSettled(cb: (url: string, ok: boolean) => void): () => void {
  settledListeners.add(cb);
  return () => {
    settledListeners.delete(cb);
  };
}

/**
 * Returns the shared worker-capped Draco decompressor instance.
 * Limiting the Web Worker pool to <= 2 keeps Emscripten WASM heap usage low.
 */
export function getPreDracoDecompressor(): DRACOLoader {
  if (!sharedDracoDecompressor) {
    const loader = new DRACOLoader(glbLoadingManager);
    loader.setDecoderPath(DRACO_DECODER_PATH);
    loader.setDecoderConfig({
      type: typeof WebAssembly === 'object' ? 'wasm' : 'js',
    });
    const hwThreads = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2;
    loader.setWorkerLimit(Math.max(1, Math.min(2, hwThreads)));
    sharedDracoDecompressor = loader;
  }
  return sharedDracoDecompressor;
}

/**
 * Pre-warms the local Draco WASM decoder and worker blob script ahead of GLB parsing.
 */
export function prewarmDracoDecompressor(): DRACOLoader {
  const loader = getPreDracoDecompressor();
  loader.preload();
  return loader;
}

/**
 * Terminates active Draco Web Workers once initial scene models are decoded,
 * reclaiming worker WASM heaps while leaving the loader ready if needed later.
 */
export function releaseDracoWorkerPool(): void {
  sharedDracoDecompressor?.dispose();
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

async function decodeWithDataUriImage(bufferView: ArrayBuffer, mimeType: string): Promise<HTMLImageElement> {
  const base64 = arrayBufferToBase64(bufferView);
  const dataUri = `data:${mimeType};base64,${base64}`;
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to decode embedded ${mimeType} texture`));
    img.src = dataUri;
  });
}

/**
 * Decodes an embedded GLB bufferView image directly in memory without creating
 * blob: object URLs or invoking fetch(blob:...), avoiding sandboxed fetch errors.
 */
async function decodeBufferViewToTexture(bufferView: ArrayBuffer, mimeType: string): Promise<THREE.Texture> {
  const blob = new Blob([bufferView], { type: mimeType });
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, {
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none',
      });
      const texture = new THREE.Texture(bitmap);
      texture.needsUpdate = true;
      return texture;
    } catch {
      // Fall through to HTMLImageElement data-URI decoding
    }
  }
  const img = await decodeWithDataUriImage(bufferView, mimeType);
  const texture = new THREE.Texture(img);
  texture.needsUpdate = true;
  return texture;
}

interface GltfParserLike {
  json?: {
    images?: Array<{ bufferView?: number; mimeType?: string; extras?: Record<string, unknown> }>;
  };
  sourceCache: Record<number, Promise<THREE.Texture>>;
  loadImageSource: (sourceIndex: number, loader: unknown) => Promise<THREE.Texture>;
  getDependency: (type: 'bufferView', index: number) => Promise<ArrayBuffer>;
}

function registerInMemoryTexturePlugin(loader: GLTFLoader): void {
  loader.register((rawParser) => {
    const parser = rawParser as unknown as GltfParserLike;
    const origLoadImageSource = parser.loadImageSource.bind(parser);
    parser.loadImageSource = (sourceIndex: number, texLoader: unknown) => {
      const sourceDef = parser.json?.images?.[sourceIndex];
      if (!sourceDef || sourceDef.bufferView === undefined) {
        return origLoadImageSource(sourceIndex, texLoader);
      }
      const cached = parser.sourceCache[sourceIndex];
      if (cached !== undefined) {
        return cached.then((texture) => texture.clone());
      }
      const promise = parser
        .getDependency('bufferView', sourceDef.bufferView)
        .then(async (bufferView) => {
          const mimeType = sourceDef.mimeType || 'image/webp';
          const texture = await decodeBufferViewToTexture(bufferView, mimeType);
          if (sourceDef.extras && typeof sourceDef.extras === 'object') {
            Object.assign(texture.userData, sourceDef.extras);
          }
          texture.userData.mimeType = mimeType;
          return texture;
        });
      parser.sourceCache[sourceIndex] = promise;
      return promise;
    };
    return { name: 'IN_MEMORY_BUFFER_TEXTURE_DECODER' } as unknown as GLTFLoaderPlugin;
  });
}

/**
 * Extension hook passed to drei's `useGLTF` and `useGLTF.preload`.
 * Attaches the pre-warmed local Draco decompressor, Meshopt decoder, isolated
 * LoadingManager, and in-memory embedded texture decoder once per loader instance.
 */
export function extendGlbLoaderWithPreDraco(rawLoader: unknown): void {
  const loader = rawLoader as GLTFLoader;
  if (!loader || configuredLoaders.has(loader)) return;
  configuredLoaders.add(loader);

  loader.manager = glbLoadingManager;
  loader.setDRACOLoader(getPreDracoDecompressor());
  loader.setMeshoptDecoder(typeof MeshoptDecoder === 'function' ? MeshoptDecoder() : MeshoptDecoder);
  registerInMemoryTexturePlugin(loader);

  const origLoad = loader.load.bind(loader);
  loader.load = (url, onLoad, onProgress, onError) => {
    const notify = (ok: boolean) => {
      queueMicrotask(() => {
        settledListeners.forEach((cb) => cb(url, ok));
      });
    };
    return origLoad(
      url,
      (gltf) => {
        notify(true);
        onLoad(gltf);
      },
      onProgress,
      (err) => {
        notify(false);
        onError?.(err);
      }
    );
  };
}
