import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { HERO_MEDIA, HERO_SPLIT_QUERY } from '../../config/constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  attachHeroVideo,
  isHeroDubMutingVideo,
  loadFullHeroVideoBlob,
  switchToFullClip,
  toMediaVolume,
} from '../../utils/heroPlayer';

interface HeroVideoProps {
  paused: boolean;
  soundOn: boolean;
  volume: number;
  onSoundEnd: () => void;
  onEnded: () => void;
  onMediaReady?: () => void;
  onLoadProgress?: (progress: number) => void;
  onPlayingChange?: (playing: boolean) => void;
}

const prefersSaveData = (): boolean =>
  typeof navigator !== 'undefined' &&
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

const HeroVideo: React.FC<HeroVideoProps> = ({
  paused,
  soundOn,
  volume,
  onSoundEnd,
  onEnded,
  onMediaReady,
  onLoadProgress,
  onPlayingChange,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onMediaReadyRef = useRef(onMediaReady);
  onMediaReadyRef.current = onMediaReady;
  const onLoadProgressRef = useRef(onLoadProgress);
  onLoadProgressRef.current = onLoadProgress;
  const onPlayingChangeRef = useRef(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;

  const readySentRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isSplit = useMediaQuery(HERO_SPLIT_QUERY);
  const isMobileViewport = useMediaQuery('(max-width: 767px)');
  const [failed, setFailed] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fullyLoadedSrc, setFullyLoadedSrc] = useState<string | null>(null);

  const notifyMediaReady = () => {
    if (readySentRef.current) return;
    readySentRef.current = true;
    onLoadProgressRef.current?.(100);
    onMediaReadyRef.current?.();
  };

  // Asking for sound is an explicit request to play, so it overrides the still.
  const showStill = failed || ((prefersReducedMotion || prefersSaveData()) && !soundOn);

  const targetVideoUrl = isMobileViewport ? HERO_MEDIA.mp4Mobile : HERO_MEDIA.mp4;

  // Download 100% of the optimized MP4 (1.3 MB mobile / 2.1 MB desktop, both with full audio)
  // into memory before revealing Quick View so playback never buffers or stutters.
  useEffect(() => {
    if (showStill) {
      onPlayingChangeRef.current?.(false);
      return;
    }

    let cancelled = false;
    setFullyLoadedSrc(null);
    readySentRef.current = false;
    onLoadProgressRef.current?.(10);

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) {
        notifyMediaReady();
      }
    }, 12000);

    loadFullHeroVideoBlob(targetVideoUrl, (pct) => {
      if (!cancelled) {
        onLoadProgressRef.current?.(Math.max(12, Math.min(96, pct)));
      }
    })
      .then((blobUrl) => {
        if (!cancelled) {
          setFullyLoadedSrc(blobUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFullyLoadedSrc(targetVideoUrl);
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, [showStill, targetVideoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !fullyLoadedSrc) return;
    video.dataset.clip = 'full';
    return attachHeroVideo(video);
  }, [showStill, fullyLoadedSrc]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !fullyLoadedSrc) return;
    if (soundOn) {
      switchToFullClip(video);
      setUserPaused(false);
    }
    video.volume = toMediaVolume(volume);
    video.muted = !soundOn || volume <= 0 || isHeroDubMutingVideo();
  }, [soundOn, volume, showStill, fullyLoadedSrc]);

  const hasStartedOnceRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !fullyLoadedSrc) return;
    let startTimer: number | null = null;

    const startPlayback = () => {
      if (paused || userPaused || document.hidden || video.ended) return;
      if (!hasStartedOnceRef.current) {
        hasStartedOnceRef.current = true;
        if (video.currentTime > 0.05) {
          video.currentTime = 0;
        }
      }
      video.play().catch(() => {
        if (soundOn) onSoundEnd();
      });
    };

    const sync = () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer);
        startTimer = null;
      }
      if (paused || userPaused || document.hidden) {
        video.pause();
        onPlayingChangeRef.current?.(false);
        return;
      }
      if (video.ended) {
        onPlayingChangeRef.current?.(false);
        return;
      }
      if (!hasStartedOnceRef.current) {
        startTimer = window.setTimeout(() => {
          startTimer = null;
          startPlayback();
        }, 120);
        return;
      }
      startPlayback();
    };

    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer);
      }
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused, userPaused, showStill, fullyLoadedSrc, soundOn, onSoundEnd]);

  useEffect(() => {
    return () => {
      onPlayingChangeRef.current?.(false);
    };
  }, []);

  const handleTogglePlayback = () => {
    const video = videoRef.current;
    if (!video || showStill || paused || !fullyLoadedSrc) return;

    if (video.ended) {
      video.currentTime = 0;
      setProgress(0);
      setUserPaused(false);
      video.play().catch(() => {
        if (soundOn) onSoundEnd();
      });
      return;
    }

    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {
        if (soundOn) onSoundEnd();
      });
    } else {
      setUserPaused(true);
      video.pause();
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration || Number.isNaN(video.duration)) return;
    setProgress(Math.min(1, Math.max(0, video.currentTime / video.duration)));
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#04070d]">
      {/* Unified studio depth backdrop matching hero-poster */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-35 filter blur-3xl"
        style={{ backgroundImage: `url(${HERO_MEDIA.poster})` }}
      />

      {/* Ambient studio radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 65% at 62% 48%, rgba(6, 182, 212, 0.16), rgba(15, 23, 42, 0.55) 55%, rgba(4, 7, 13, 0.92) 100%), radial-gradient(ellipse 45% 45% at 32% 48%, rgba(236, 72, 153, 0.08), transparent 72%)',
        }}
      />

      {/* Subtle architectural grid across the stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56, 189, 248, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.14) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 52% 48%, #000 25%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 52% 48%, #000 25%, transparent 82%)',
        }}
      />

      {isSplit ? (
        /* Centered 2-column architectural showcase synced with Hero.tsx */
        <div className="relative mx-auto grid h-full w-full max-w-[1060px] grid-cols-[1.15fr_0.85fr] items-center gap-8 px-8 pt-16 pb-28 lg:gap-12 lg:px-12">
          <div aria-hidden="true" />
          <div className="group relative aspect-[9/16] h-[min(74vh,680px)] justify-self-start overflow-hidden rounded-2xl border border-cyan-400/20 bg-black/50 shadow-[0_0_55px_rgba(0,240,255,0.12),0_24px_64px_rgba(0,0,0,0.85)]">
            {showStill ? (
              <img
                src={HERO_MEDIA.still}
                alt=""
                onLoad={notifyMediaReady}
                onError={notifyMediaReady}
                className="h-full w-full object-cover"
              />
            ) : !fullyLoadedSrc ? (
              <img
                src={HERO_MEDIA.poster}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  src={fullyLoadedSrc}
                  poster={HERO_MEDIA.poster}
                  muted={!soundOn || volume <= 0}
                  onCanPlay={notifyMediaReady}
                  onCanPlayThrough={notifyMediaReady}
                  onLoadedData={notifyMediaReady}
                  onPlay={() => {
                    setUserPaused(false);
                    onPlayingChangeRef.current?.(true);
                  }}
                  onPause={() => {
                    onPlayingChangeRef.current?.(false);
                  }}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => {
                    setProgress(1);
                    onPlayingChangeRef.current?.(false);
                    onEnded();
                  }}
                  playsInline
                  preload="auto"
                  tabIndex={-1}
                  onError={() => {
                    setFailed(true);
                    onPlayingChangeRef.current?.(false);
                    notifyMediaReady();
                  }}
                  className="h-full w-full transform-gpu object-cover"
                />

                {/* Direct stage play/pause control */}
                <button
                  type="button"
                  data-video-control
                  onClick={handleTogglePlayback}
                  aria-label={userPaused ? 'Play presentation video' : 'Pause presentation video'}
                  aria-pressed={userPaused}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/0 transition-colors hover:bg-black/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md transition-all duration-200 ${
                      userPaused
                        ? 'scale-100 opacity-100'
                        : 'scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                    }`}
                  >
                    {userPaused ? (
                      <Play aria-hidden="true" className="h-5 w-5 translate-x-0.5" />
                    ) : (
                      <Pause aria-hidden="true" className="h-5 w-5" />
                    )}
                  </span>
                </button>

                {/* Live hairline timeline synced to real video progress */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/10"
                >
                  <div
                    className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 to-pink-400 transition-transform duration-150 ease-linear"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Mobile / portrait full-bleed HD presentation */
        <div className="relative h-full w-full overflow-hidden">
          {showStill ? (
            <img
              src={HERO_MEDIA.still}
              alt=""
              onLoad={notifyMediaReady}
              onError={notifyMediaReady}
              className="h-full w-full object-cover object-center"
            />
          ) : !fullyLoadedSrc ? (
            <img
              src={HERO_MEDIA.poster}
              alt=""
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                src={fullyLoadedSrc}
                poster={HERO_MEDIA.poster}
                muted={!soundOn || volume <= 0}
                onCanPlay={notifyMediaReady}
                onCanPlayThrough={notifyMediaReady}
                onLoadedData={notifyMediaReady}
                onPlay={() => {
                  setUserPaused(false);
                  onPlayingChangeRef.current?.(true);
                }}
                onPause={() => {
                  onPlayingChangeRef.current?.(false);
                }}
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => {
                  setProgress(1);
                  onPlayingChangeRef.current?.(false);
                  onEnded();
                }}
                playsInline
                preload="auto"
                tabIndex={-1}
                onError={() => {
                  setFailed(true);
                  onPlayingChangeRef.current?.(false);
                  notifyMediaReady();
                }}
                className="h-full w-full transform-gpu object-cover object-center"
              />

              <button
                type="button"
                data-video-control
                onClick={handleTogglePlayback}
                aria-label={userPaused ? 'Play presentation video' : 'Pause presentation video'}
                aria-pressed={userPaused}
                className="absolute inset-0 z-[1] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-[#070b14]/80 text-white transition-all duration-200 ${
                    userPaused ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
                  }`}
                >
                  <Play aria-hidden="true" className="h-6 w-6 translate-x-0.5" />
                </span>
              </button>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom,0px))] z-[2] h-[2px] bg-white/15 md:bottom-0"
              >
                <div
                  className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 to-sky-400 transition-transform duration-150 ease-linear"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            </>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#02050d]/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#02050d]/78 to-transparent"
          />
        </div>
      )}
    </div>
  );
};

export default HeroVideo;
