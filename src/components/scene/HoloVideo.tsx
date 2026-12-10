import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  VideoTexture,
} from 'three';
import { HERO_MEDIA } from '../../config/constants';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  attachHeroVideo,
  getEffectiveHeroMediaVolume,
  isHeroDubMutingVideo,
  loadFullHeroVideoBlob,
  switchToFullClip,
  toMediaVolume,
} from '../../utils/heroPlayer';
import { getPreferredHeroVideoUrl } from '../../utils/assetPreloader';

interface HoloVideoProps {
  paused: boolean;
  soundOn: boolean;
  volume: number;
  /** Audible playback was refused; the caller falls back to muted. */
  onSoundEnd: () => void;
  /** The clip played through. It stays frozen on its last frame. */
  onEnded: () => void;
  /** Hide procedural projector base when replaced by GLB hologram projector */
  hideBase?: boolean;
  /** Fires once poster/still texture is ready so the scene reveals without waiting on full MP4 */
  onMediaReady?: () => void;
}

// Expanded lateral width gives the holographic projection a wide, commanding cinematic presence
// across the scene, allowing all elements, diagrams, and telemetry to breathe horizontally.
const PLANE_HEIGHT = 6.0;
const PLANE_WIDTH = 4.6; // Expands lateral field by ~36% (from 3.375 to 4.6)
const HOLO_COLOR = '#00ffff';

const EMITTER_RADIUS = 1.3;
const BEAM_HEIGHT = 1;
const SCAN_HEIGHT = 0.7;
const SCAN_PERIOD = 5;

const prefersSaveData = (): boolean =>
  typeof navigator !== 'undefined' &&
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

const createGradientTexture = (
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void,
): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx, canvas);
  return new CanvasTexture(canvas);
};

// Procedurally generated high-precision Hermite edge-fade alpha map.
// Feathers the lateral edges softly so the video doesn't have harsh cut-off borders against the dark 3D scene,
// while keeping 100% solid opacity across the engineer's name ("ING. LUIS MARTÍNEZ") and HUD graphics.
const createEdgeFade = (): CanvasTexture =>
  createGradientTexture(128, 256, (ctx, canvas) => {
    const imgData = ctx.createImageData(canvas.width, canvas.height);
    const data = imgData.data;
    const w = canvas.width;
    const h = canvas.height;

    const smoothstep = (min: number, max: number, value: number) => {
      const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
      return x * x * (3 - 2 * x);
    };

    for (let y = 0; y < h; y++) {
      const v = y / (h - 1); // 0 at top, 1 at bottom
      // Vertical fade: smooth top entry and bottom dissolution into the hologram emitter cone
      let fadeY = 1.0;
      if (v < 0.02) {
        fadeY = smoothstep(0.0, 0.02, v);
      } else if (v > 0.88) {
        fadeY = 1.0 - smoothstep(0.88, 0.995, v);
      }

      for (let x = 0; x < w; x++) {
        const u = x / (w - 1); // 0 at left, 1 at right

        // Horizontal feathering:
        // Left: smooth 3.5% Hermite roll-off eliminating the edge seam
        // Right: full 1.0 opacity up to 0.968 (protecting 'ING. LUIS MARTÍNEZ' and all presentation elements),
        // followed by a smooth roll-off to 0 at 1.000 eliminating the right seam
        let fadeX = 1.0;
        if (u < 0.035) {
          fadeX = smoothstep(0.0, 0.035, u);
        } else if (u > 0.968) {
          fadeX = 1.0 - smoothstep(0.968, 1.0, u);
        }

        const alpha = Math.round(fadeX * fadeY * 255);
        const idx = (y * w + x) * 4;
        data[idx] = alpha;     // R
        data[idx + 1] = alpha; // G (Three.js alphaMap samples the green channel)
        data[idx + 2] = alpha; // B
        data[idx + 3] = alpha; // A
      }
    }

    ctx.putImageData(imgData, 0, 0);
  });

// Soft cyan holographic aura texture that extends slightly beyond the video bounds,
// giving it an ethereal spatial dispersion and dissolving the perimeter into the 3D room.
const createBackGlowTexture = (): CanvasTexture =>
  createGradientTexture(256, 512, (ctx, canvas) => {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const rx = canvas.width / 2;
    const ry = canvas.height / 2;

    const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
    rad.addColorStop(0, 'rgba(0, 240, 255, 0.35)');
    rad.addColorStop(0.3, 'rgba(0, 220, 255, 0.20)');
    rad.addColorStop(0.65, 'rgba(0, 160, 255, 0.07)');
    rad.addColorStop(0.88, 'rgba(0, 100, 255, 0.015)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

// Bright at the emitter, gone by the time the beam reaches the picture.
const createBeamFade = (): CanvasTexture =>
  createGradientTexture(4, 64, (ctx, canvas) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(1, '#fff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

// A soft horizontal band, used for the scan line that sweeps the picture.
const createScanFade = (): CanvasTexture =>
  createGradientTexture(4, 64, (ctx, canvas) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(0.5, '#fff');
    gradient.addColorStop(1, '#000');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

const loadImageTexture = (url: string, onSettled?: () => void): Texture => {
  const texture = new TextureLoader().load(url, onSettled, undefined, onSettled);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.anisotropy = 4;
  return texture;
};

const HoloVideo: React.FC<HoloVideoProps> = ({
  paused,
  soundOn,
  volume,
  onSoundEnd,
  onEnded,
  hideBase = false,
  onMediaReady,
}) => {
  const gl = useThree((state) => state.gl);
  const ringRef = useRef<Mesh>(null);
  const scanRef = useRef<Mesh>(null);
  const pictureRef = useRef<Mesh>(null);
  const pictureMaterialRef = useRef<MeshBasicMaterial>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [videoTexture, setVideoTexture] = useState<VideoTexture | null>(null);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [videoFrameReady, setVideoFrameReady] = useState(false);

  // Asking for sound is an explicit request to play, so it overrides the still.
  const showStill = (prefersReducedMotion || prefersSaveData()) && !soundOn;

  const onMediaReadyRef = useRef(onMediaReady);
  onMediaReadyRef.current = onMediaReady;
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const onSoundEndRef = useRef(onSoundEnd);
  onSoundEndRef.current = onSoundEnd;

  const [imageReady, setImageReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const readyNotifiedRef = useRef(false);

  // Shown until the first decoded video frame is uploaded to GPU, and permanently
  // for visitors who asked for reduced motion or data saving.
  const [imageTexture, setImageTexture] = useState<Texture | null>(null);
  useEffect(() => {
    let active = true;
    setImageReady(false);
    const texture = loadImageTexture(showStill ? HERO_MEDIA.still : HERO_MEDIA.poster, () => {
      if (!active) return;
      gl.initTexture(texture);
      setImageReady(true);
    });
    setImageTexture(texture);
    return () => {
      active = false;
      texture.dispose();
      setImageTexture(null);
    };
  }, [showStill, gl]);

  const edgeFade = useMemo(createEdgeFade, []);
  const beamFade = useMemo(createBeamFade, []);
  const scanFade = useMemo(createScanFade, []);
  const backGlowTexture = useMemo(createBackGlowTexture, []);
  useEffect(
    () => () => {
      edgeFade.dispose();
      beamFade.dispose();
      scanFade.dispose();
      backGlowTexture.dispose();
    },
    [edgeFade, beamFade, scanFade, backGlowTexture],
  );

  useEffect(() => {
    if (showStill) {
      setVideoFrameReady(false);
      setVideoReady(true);
      return;
    }

    let cancelled = false;
    setVideoFrameReady(false);
    setVideoReady(false);

    const videoUrl = getPreferredHeroVideoUrl();
    const element = document.createElement('video');
    element.dataset.clip = 'full';
    element.crossOrigin = 'anonymous';
    // Start muted while behind the opaque loading curtain so hardware frame-0 warm-up
    // is permitted by browser autoplay policies without producing sound before reveal.
    element.muted = true;
    element.loop = false;
    element.playsInline = true;
    element.setAttribute('playsinline', '');
    element.setAttribute('webkit-playsinline', '');
    element.disableRemotePlayback = true;
    element.preload = 'auto';
    element.volume = getEffectiveHeroMediaVolume();

    // Keep the video element attached to the DOM (1x1 off-visual) so browsers do not
    // deprioritize hardware decoding or throttle requestVideoFrameCallback behind audio.
    element.setAttribute('aria-hidden', 'true');
    element.tabIndex = -1;
    element.style.cssText =
      'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0.001;pointer-events:none;z-index:-1;';
    document.body.appendChild(element);

    let texture: VideoTexture | null = null;
    let settled = false;
    let rvfcHandle: number | null = null;
    let warmupTimer: number | null = null;

    type VideoWithRvfc = HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number;
      cancelVideoFrameCallback?: (handle: number) => void;
    };
    const rvfcVideo = element as VideoWithRvfc;

    const createTextureIfNeeded = () => {
      if (texture || cancelled) return;
      texture = new VideoTexture(element);
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.generateMipmaps = false;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      setVideoTexture(texture);
      if (typeof rvfcVideo.requestVideoFrameCallback === 'function') {
        rvfcHandle = rvfcVideo.requestVideoFrameCallback(() => {
          if (cancelled) return;
          setVideoFrameReady(true);
        });
      }
    };

    const completeReady = (hasDecodedFrame: boolean) => {
      if (cancelled) return;
      createTextureIfNeeded();
      if (texture && element.readyState >= 2 && element.videoWidth > 0) {
        texture.needsUpdate = true;
        gl.initTexture(texture);
      }
      if (hasDecodedFrame && element.videoWidth > 0) {
        setVideoFrameReady(true);
      }
      setVideoReady(true);
    };

    const finalizeReady = (hasDecodedFrame: boolean) => {
      if (cancelled) return;
      if (warmupTimer !== null) {
        window.clearTimeout(warmupTimer);
        warmupTimer = null;
      }
      element.pause();

      // If warm-up advanced past frame 0, finish the seek back to keyframe 0 BEFORE
      // lifting the loading curtain so play() never stalls flushing the H.264 decoder.
      if (element.currentTime > 0.04) {
        let seekDone = false;
        const onSeekSettled = () => {
          if (seekDone || cancelled) return;
          seekDone = true;
          element.removeEventListener('seeked', onSeekSettled);
          completeReady(hasDecodedFrame);
        };
        element.addEventListener('seeked', onSeekSettled, { once: true });
        warmupTimer = window.setTimeout(onSeekSettled, 280);
        try {
          element.currentTime = 0;
        } catch {
          onSeekSettled();
        }
        return;
      }

      completeReady(hasDecodedFrame);
    };

    const markReady = () => {
      if (settled || cancelled) return;
      settled = true;
      createTextureIfNeeded();

      // Silently warm-decode frame 0 behind the loading curtain so WebGL uploads a real
      // video surface immediately and zero blank frames appear when the curtain lifts.
      let finished = false;
      const done = (decoded: boolean) => {
        if (finished || cancelled) return;
        finished = true;
        finalizeReady(decoded);
      };

      warmupTimer = window.setTimeout(() => done(element.readyState >= 2), 450);

      element.muted = true;
      const playPromise = element.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (cancelled || finished) return;
            if (typeof rvfcVideo.requestVideoFrameCallback === 'function') {
              rvfcVideo.requestVideoFrameCallback(() => done(true));
            } else {
              window.requestAnimationFrame(() => done(true));
            }
          })
          .catch(() => {
            done(element.readyState >= 2);
          });
      } else {
        done(element.readyState >= 2);
      }
    };

    const handleError = () => {
      if (cancelled) return;
      setVideoReady(true);
    };

    element.addEventListener('canplaythrough', markReady, { once: true });
    element.addEventListener('loadeddata', markReady, { once: true });
    element.addEventListener('error', handleError, { once: true });

    // Safety fallback if a device suspends background video decoding before first gesture
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !settled) {
        if (element.readyState >= 2) {
          createTextureIfNeeded();
          if (texture && element.videoWidth > 0) {
            gl.initTexture(texture);
            setVideoFrameReady(true);
          }
        }
        setVideoReady(true);
      }
    }, 18000);

    setVideo(element);
    const detach = attachHeroVideo(element);

    // Download 100% of the optimized zero-B-frame MP4 into RAM so WebGL VideoTexture never stalls
    loadFullHeroVideoBlob(videoUrl)
      .then((blobUrl) => {
        if (cancelled) return;
        element.src = blobUrl;
        element.load();
        if (element.readyState >= 2) {
          markReady();
        }
      })
      .catch(() => {
        if (cancelled) return;
        element.src = videoUrl;
        element.load();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      if (warmupTimer !== null) {
        window.clearTimeout(warmupTimer);
      }
      if (rvfcHandle !== null && typeof rvfcVideo.cancelVideoFrameCallback === 'function') {
        rvfcVideo.cancelVideoFrameCallback(rvfcHandle);
      }
      detach();
      element.removeEventListener('canplaythrough', markReady);
      element.removeEventListener('loadeddata', markReady);
      element.removeEventListener('error', handleError);
      element.pause();
      element.removeAttribute('src');
      element.load();
      element.remove();
      texture?.dispose();
      setVideoTexture(null);
      setVideoFrameReady(false);
      setVideo(null);
    };
  }, [showStill, gl]);

  useEffect(() => {
    if (imageReady && (showStill || videoReady) && !readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onMediaReadyRef.current?.();
    }
  }, [imageReady, videoReady, showStill]);

  // Keep audio volume and mute state synchronized once ready (never unmute before reveal or while dubbed).
  useEffect(() => {
    if (!video || !videoReady) return;
    if (soundOn) switchToFullClip(video);
    video.volume = toMediaVolume(volume);
    video.muted = paused || !soundOn || volume <= 0 || isHeroDubMutingVideo();
  }, [video, videoReady, paused, soundOn, volume]);

  useEffect(() => {
    if (!video) return;
    video.addEventListener('ended', onEnded);
    return () => video.removeEventListener('ended', onEnded);
  }, [video, onEnded]);

  const hasStartedOnceRef = useRef(false);

  useEffect(() => {
    if (!video || !videoReady) return;

    const startPlayback = () => {
      if (paused || document.hidden || video.ended || !video.paused) return;
      if (!hasStartedOnceRef.current) {
        hasStartedOnceRef.current = true;
        if (video.currentTime > 0.12) {
          video.currentTime = 0;
        }
      }
      video.volume = toMediaVolume(volumeRef.current);
      video.muted = !soundOnRef.current || volumeRef.current <= 0 || isHeroDubMutingVideo();

      // Start immediately on reveal. If unmuted autoplay is refused by browser policy,
      // retry muted in the exact same microtask so playback begins with zero delay.
      video.play().catch(() => {
        if (!video.muted) {
          video.muted = true;
          onSoundEndRef.current();
          video.play().catch(() => undefined);
        }
      });
    };

    const sync = () => {
      if (paused || document.hidden) {
        video.pause();
        return;
      }
      if (video.ended || !video.paused) return;
      startPlayback();
    };

    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
    };
  }, [video, videoReady, paused]);

  // Three.js VideoTexture already syncs decoded video frames via requestVideoFrameCallback
  // natively; only keep lightweight emitter/scan animations here to avoid duplicate GPU uploads.
  useFrame((state) => {
    if (!videoFrameReady && videoTexture && video && video.readyState >= 2 && video.videoWidth > 0) {
      setVideoFrameReady(true);
    }

    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (ringRef.current) ringRef.current.rotation.z = t * 0.2;

    if (scanRef.current) {
      const progress = (t % SCAN_PERIOD) / SCAN_PERIOD;
      scanRef.current.position.y = 0.1 + SCAN_HEIGHT / 2 + progress * (PLANE_HEIGHT - SCAN_HEIGHT);
    }

    if (pictureMaterialRef.current) {
      pictureMaterialRef.current.opacity = 0.98 + Math.sin(t * 9) * 0.02;
    }
  });

  const map = videoTexture && videoFrameReady ? videoTexture : imageTexture;

  return (
    <group>
      {!hideBase && (
        <>
          {/* Floating emitter */}
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[EMITTER_RADIUS, EMITTER_RADIUS * 0.82, 0.12, 48]} />
            <meshStandardMaterial color="#111c33" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.5, 0.16, 0.26, 32]} />
            <meshStandardMaterial color="#0b1120" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, EMITTER_RADIUS * 0.9, 48]} />
            <meshBasicMaterial color={HOLO_COLOR} transparent opacity={0.16} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[EMITTER_RADIUS, 0.022, 8, 64]} />
            <meshBasicMaterial color={HOLO_COLOR} toneMapped={false} />
          </mesh>
          <mesh ref={ringRef} position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62, 0.012, 8, 48, Math.PI * 1.6]} />
            <meshBasicMaterial color={HOLO_COLOR} transparent opacity={0.7} blending={AdditiveBlending} toneMapped={false} />
          </mesh>
        </>
      )}

      {/* Light cone from the emitter up to the picture */}
      <mesh position={[0, BEAM_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[PLANE_WIDTH * 0.52, EMITTER_RADIUS * 0.85, BEAM_HEIGHT, 48, 1, true]} />
        <meshBasicMaterial
          color={HOLO_COLOR}
          alphaMap={beamFade}
          transparent
          opacity={0.18}
          side={DoubleSide}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      {/* Atmospheric holographic edge aura that softly diffuses video boundaries into the room */}
      <mesh position={[0, PLANE_HEIGHT / 2 + 0.1, -0.015]}>
        <planeGeometry args={[PLANE_WIDTH * 1.25, PLANE_HEIGHT * 1.06]} />
        <meshBasicMaterial
          map={backGlowTexture}
          transparent
          opacity={0.36}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      {map && (
        <mesh ref={pictureRef} position={[0, PLANE_HEIGHT / 2 + 0.1, 0]} scale={[1, 1, 1]}>
          <planeGeometry args={[PLANE_WIDTH, PLANE_HEIGHT]} />
          <meshBasicMaterial
            ref={pictureMaterialRef}
            key={map.uuid}
            map={map}
            alphaMap={edgeFade}
            transparent
            depthWrite={false}
            toneMapped={false}
            fog={false}
          />
        </mesh>
      )}

      {/* Lateral holographic aperture accents (HDR luminance triggers selective neon bloom) */}
      <group position={[0, PLANE_HEIGHT / 2 + 0.1, 0.01]}>
        <mesh position={[-PLANE_WIDTH / 2 - 0.08, 0, 0]}>
          <planeGeometry args={[0.022, PLANE_HEIGHT * 0.65]} />
          <meshBasicMaterial
            color={[0, 1.55, 1.85]}
            transparent
            opacity={0.42}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[PLANE_WIDTH / 2 + 0.08, 0, 0]}>
          <planeGeometry args={[0.022, PLANE_HEIGHT * 0.65]} />
          <meshBasicMaterial
            color={[0, 1.55, 1.85]}
            transparent
            opacity={0.42}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {!prefersReducedMotion && (
        <mesh ref={scanRef} position={[0, 0.1 + SCAN_HEIGHT / 2, 0.02]}>
          <planeGeometry args={[PLANE_WIDTH * 0.98, SCAN_HEIGHT]} />
          <meshBasicMaterial
            color={HOLO_COLOR}
            alphaMap={scanFade}
            transparent
            opacity={0.1}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
            fog={false}
          />
        </mesh>
      )}

      <Sparkles
        position={[0, PLANE_HEIGHT / 2, 0.1]}
        scale={[PLANE_WIDTH + 1.2, PLANE_HEIGHT, 0.8]}
        count={32}
        speed={0.8}
        color={HOLO_COLOR}
        size={3}
        opacity={0.55}
        noise={0.5}
      />
    </group>
  );
};

export default HoloVideo;
