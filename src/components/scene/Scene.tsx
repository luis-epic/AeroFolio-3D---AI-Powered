import React, { useCallback, useEffect, useRef, useState, Suspense } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Section } from '../../types';
import Experience from './Experience';
import { glbLoadingManager, preloadAllRoomGlbs, subscribeGlbProgress } from './GlbRoomElements';
import { releaseDracoWorkerPool } from '../../utils/preDracoDecompressor';
import {
  preloadAllGalleryTextures,
  subscribeGalleryTextureProgress,
  uploadGalleryTexturesToGpu,
} from '../../utils/galleryTexturePreloader';
import type { LoadingStage } from '../common/Loader';
import type { CameraBridge } from '../../utils/cameraTourStore';

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const PostProcessingRig: React.FC<{ isSoftwareGl: boolean; lowPerf: boolean }> = ({
  isSoftwareGl,
  lowPerf,
}) => {
  const screenWidth = useThree((state) => state.size.width);
  const isMobile = screenWidth < 768;

  // Skip multi-pass post-processing composer on software WebGL, low-perf devices, or phones
  if (isSoftwareGl || lowPerf || isMobile) return null;

  return (
    <EffectComposer enableNormalPass={false} multisampling={0}>
      {/* Selective HDR Bloom makes cyber neons & LED fixtures glow without blurring normal textures */}
      <Bloom
        luminanceThreshold={1.08}
        luminanceSmoothing={0.28}
        mipmapBlur
        intensity={0.72}
        radius={0.54}
      />
    </EffectComposer>
  );
};

const GalleryGpuUploader: React.FC<{
  texturesReady: boolean;
  onUploaded: () => void;
}> = ({ texturesReady, onUploaded }) => {
  const gl = useThree((state) => state.gl);
  const uploadedRef = useRef(false);

  useEffect(() => {
    if (!texturesReady || uploadedRef.current) return;
    uploadedRef.current = true;
    uploadGalleryTexturesToGpu(gl);
    onUploaded();
  }, [texturesReady, gl, onUploaded]);

  return null;
};

interface LoadCoordinatorProps {
  glbsDone: boolean;
  glbLoaded: number;
  glbTotal: number;
  galleryLoaded: number;
  galleryTotal: number;
  galleryTexturesReady: boolean;
  galleryGpuReady: boolean;
  experienceMounted: boolean;
  holoMediaReady: boolean;
  onLoadProgress: (progress: number, stage: LoadingStage) => void;
  onSceneReady: () => void;
}

const LoadCoordinator: React.FC<LoadCoordinatorProps> = ({
  glbsDone,
  glbLoaded,
  glbTotal,
  galleryLoaded,
  galleryTotal,
  galleryTexturesReady,
  galleryGpuReady,
  experienceMounted,
  holoMediaReady,
  onLoadProgress,
  onSceneReady,
}) => {
  const [managerActive, setManagerActive] = useState(false);
  const [managerProgress, setManagerProgress] = useState(100);
  const readyFiredRef = useRef(false);
  const onProgressRef = useRef(onLoadProgress);
  const onReadyRef = useRef(onSceneReady);
  onProgressRef.current = onLoadProgress;
  onReadyRef.current = onSceneReady;

  useEffect(() => {
    let active = true;
    const prevStart = glbLoadingManager.onStart;
    const prevProgress = glbLoadingManager.onProgress;
    const prevLoad = glbLoadingManager.onLoad;
    const prevError = glbLoadingManager.onError;

    const scheduleUpdate = (nextActive: boolean, nextPct?: number) => {
      queueMicrotask(() => {
        if (!active) return;
        setManagerActive(nextActive);
        if (nextPct !== undefined) setManagerProgress(nextPct);
      });
    };

    glbLoadingManager.onStart = (url, itemsLoaded, itemsTotal) => {
      prevStart?.(url, itemsLoaded, itemsTotal);
      const pct = itemsTotal > 0 ? Math.round((itemsLoaded / itemsTotal) * 100) : 0;
      scheduleUpdate(true, pct);
    };
    glbLoadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      prevProgress?.(url, itemsLoaded, itemsTotal);
      const pct = itemsTotal > 0 ? Math.round((itemsLoaded / itemsTotal) * 100) : 100;
      scheduleUpdate(itemsLoaded < itemsTotal, pct);
    };
    glbLoadingManager.onLoad = () => {
      prevLoad?.();
      scheduleUpdate(false, 100);
    };
    glbLoadingManager.onError = (url) => {
      prevError?.(url);
    };

    return () => {
      active = false;
      glbLoadingManager.onStart = prevStart;
      glbLoadingManager.onProgress = prevProgress;
      glbLoadingManager.onLoad = prevLoad;
      glbLoadingManager.onError = prevError;
    };
  }, []);

  useEffect(() => {
    if (glbsDone) {
      releaseDracoWorkerPool();
    }
  }, [glbsDone]);

  // Failsafe so slow or flaky connections never leave the full-screen loader stuck
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (readyFiredRef.current) return;
      readyFiredRef.current = true;
      onProgressRef.current(100, 'ready');
      onReadyRef.current();
    }, 22000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (readyFiredRef.current) return;

    if (!glbsDone || !experienceMounted) {
      const ratio = glbTotal > 0 ? glbLoaded / glbTotal : 0;
      onProgressRef.current(Math.round(18 + ratio * 55), 'models');
      return;
    }

    if (managerActive || !galleryTexturesReady || !galleryGpuReady) {
      const galleryRatio = galleryTotal > 0 ? galleryLoaded / galleryTotal : 1;
      const mgrRatio = managerActive ? Math.min(100, managerProgress) / 100 : 1;
      const combinedRatio = (galleryRatio + mgrRatio) * 0.5;
      const texPct = Math.round(74 + combinedRatio * 16);
      onProgressRef.current(texPct, 'textures');
      return;
    }

    if (!holoMediaReady) {
      onProgressRef.current(92, 'video');
      return;
    }

    onProgressRef.current(98, 'video');
    let cancelled = false;
    let raf2 = 0;
    // Wait two painted frames behind the opaque curtain so all 17 artworks and shaders render fully
    const raf1 = window.requestAnimationFrame(() => {
      if (cancelled || readyFiredRef.current) return;
      raf2 = window.requestAnimationFrame(() => {
        if (cancelled || readyFiredRef.current) return;
        readyFiredRef.current = true;
        onProgressRef.current(100, 'ready');
        onReadyRef.current();
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [
    glbsDone,
    glbLoaded,
    glbTotal,
    galleryLoaded,
    galleryTotal,
    galleryTexturesReady,
    galleryGpuReady,
    experienceMounted,
    managerActive,
    managerProgress,
    holoMediaReady,
  ]);

  return null;
};

interface SceneProps {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
  selectedBookId: string | null;
  onSelectBook: (bookId: string) => void;
  selectedArtworkId: string | null;
  galleryAssignments: Record<string, string>;
  onSelectArtwork: (artworkId: string) => void;
  labels: Record<Section, string>;
  videoPaused: boolean;
  soundOn: boolean;
  volume: number;
  onSoundEnd: () => void;
  onVideoEnded: () => void;
  cameraBridgeRef: React.MutableRefObject<CameraBridge | null>;
  tourActive: boolean;
  tourPlaying: boolean;
  tourLoop: boolean;
  tourStopIndex: number;
  onTourStopChange: (index: number) => void;
  onTourPlayingChange: (playing: boolean) => void;
  appReady: boolean;
  onLoadProgress: (progress: number, stage: LoadingStage) => void;
  onSceneReady: () => void;
}

const Scene: React.FC<SceneProps> = ({
  activeSection,
  setActiveSection,
  selectedBookId,
  onSelectBook,
  selectedArtworkId,
  galleryAssignments,
  onSelectArtwork,
  labels,
  videoPaused,
  soundOn,
  volume,
  onSoundEnd,
  onVideoEnded,
  cameraBridgeRef,
  tourActive,
  tourPlaying,
  tourLoop,
  tourStopIndex,
  onTourStopChange,
  onTourPlayingChange,
  appReady,
  onLoadProgress,
  onSceneReady,
}) => {
  const [isSoftwareGl] = useState(detectSoftwareWebGL);
  const [lowPerf, setLowPerf] = useState(isSoftwareGl);
  const [contextLost, setContextLost] = useState(false);
  const [dpr, setDpr] = useState(() => {
    if (isSoftwareGl) return 1;
    if (typeof window === 'undefined') return 1.2;
    const maxCap = window.innerWidth < 768 ? 1.2 : 1.35;
    return Math.min(window.devicePixelRatio || 1, maxCap);
  });
  const [glbProgress, setGlbProgress] = useState({ loaded: 0, total: 4 });
  const [galleryTexProgress, setGalleryTexProgress] = useState({ loaded: 0, total: 17, ready: false });
  const [galleryGpuReady, setGalleryGpuReady] = useState(false);
  const [experienceMounted, setExperienceMounted] = useState(false);
  const [holoMediaReady, setHoloMediaReady] = useState(false);
  const contextCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    preloadAllRoomGlbs();
    preloadAllGalleryTextures();
    const unsubGlb = subscribeGlbProgress((loaded, total) => {
      setGlbProgress({ loaded, total });
    });
    const unsubTex = subscribeGalleryTextureProgress((loaded, total, ready) => {
      setGalleryTexProgress({ loaded, total, ready });
    });
    return () => {
      unsubGlb();
      unsubTex();
    };
  }, []);

  useEffect(() => {
    return () => {
      contextCleanupRef.current?.();
      contextCleanupRef.current = null;
    };
  }, []);

  const handleExperienceMounted = useCallback(() => setExperienceMounted(true), []);
  const handleHoloMediaReady = useCallback(() => setHoloMediaReady(true), []);
  const handleGalleryGpuReady = useCallback(() => setGalleryGpuReady(true), []);

  const handleCanvasCreated = useCallback(({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
    contextCleanupRef.current?.();
    const domEl = gl.domElement;

    const onLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };

    domEl.addEventListener('webglcontextlost', onLost, false);
    domEl.addEventListener('webglcontextrestored', onRestored, false);
    contextCleanupRef.current = () => {
      domEl.removeEventListener('webglcontextlost', onLost, false);
      domEl.removeEventListener('webglcontextrestored', onRestored, false);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <Canvas
        camera={{ position: [0, 4, 8], fov: 45, near: 0.1, far: 200 }}
        dpr={dpr}
        onCreated={handleCanvasCreated}
        gl={{
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: false,
          alpha: false,
          powerPreference: 'high-performance',
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setDpr(1);
            setLowPerf(true);
          }}
          onIncline={() => {
            if (!isSoftwareGl) {
              setDpr(typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1.5, 1.75) : 1.5);
              setLowPerf(false);
            }
          }}
        />
        <AdaptiveDpr pixelated />
        <GalleryGpuUploader
          texturesReady={galleryTexProgress.ready}
          onUploaded={handleGalleryGpuReady}
        />
        <LoadCoordinator
          glbsDone={glbProgress.loaded >= glbProgress.total}
          glbLoaded={glbProgress.loaded}
          glbTotal={glbProgress.total}
          galleryLoaded={galleryTexProgress.loaded}
          galleryTotal={galleryTexProgress.total}
          galleryTexturesReady={galleryTexProgress.ready}
          galleryGpuReady={galleryGpuReady}
          experienceMounted={experienceMounted}
          holoMediaReady={holoMediaReady}
          onLoadProgress={onLoadProgress}
          onSceneReady={onSceneReady}
        />
        <Suspense fallback={null}>
          <Experience
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            selectedBookId={selectedBookId}
            onSelectBook={onSelectBook}
            selectedArtworkId={selectedArtworkId}
            galleryAssignments={galleryAssignments}
            onSelectArtwork={onSelectArtwork}
            labels={labels}
            videoPaused={videoPaused}
            soundOn={soundOn}
            volume={volume}
            onSoundEnd={onSoundEnd}
            onVideoEnded={onVideoEnded}
            cameraBridgeRef={cameraBridgeRef}
            tourActive={tourActive}
            tourPlaying={tourPlaying}
            tourLoop={tourLoop}
            tourStopIndex={tourStopIndex}
            onTourStopChange={onTourStopChange}
            onTourPlayingChange={onTourPlayingChange}
            appReady={appReady}
            lowPerf={lowPerf}
            onMounted={handleExperienceMounted}
            onHoloMediaReady={handleHoloMediaReady}
          />
          <PostProcessingRig isSoftwareGl={isSoftwareGl} lowPerf={lowPerf} />
        </Suspense>
      </Canvas>

      {contextLost && (
        <div
          role="alert"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#02050d]/90 px-6 text-center"
        >
          <div className="max-w-sm rounded-xl border border-white/12 bg-[#070b14] px-5 py-4 text-sm text-slate-200">
            WebGL graphics context interrupted. Restoring 3D studio...
          </div>
        </div>
      )}
    </div>
  );
};

export default Scene;
