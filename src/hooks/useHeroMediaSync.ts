import { useEffect, useRef, useState } from 'react';
import {
  getActiveHeroCue,
  HERO_SPEECH_START_SEC,
  HERO_SPEECH_TARGET_DURATION_SEC,
} from '../data/heroDialogue';
import type { Language } from '../types';
import { getCachedHeroDubUrl, preloadHeroDub } from '../utils/heroDubEngine';
import {
  setHeroDubMutingVideo,
  subscribeHeroVideoElement,
  toMediaVolume,
} from '../utils/heroPlayer';

interface UseHeroMediaSyncOptions {
  language: Language;
  soundOn: boolean;
  volume: number;
  hidden: boolean;
}

export interface HeroMediaSyncState {
  activeSubtitle: string | null;
  dubReady: boolean;
}

const SPEECH_MUTE_LEAD_SEC = 0.72;
const MIN_DUB_PLAYBACK_RATE = 0.86;
const MAX_DUB_PLAYBACK_RATE = 1.12;

function calibrateDubPlaybackRate(audio: HTMLAudioElement): void {
  const duration = audio.duration;
  if (!Number.isFinite(duration) || duration <= 0.5) return;
  const targetRate = duration / HERO_SPEECH_TARGET_DURATION_SEC;
  const clampedRate = Math.min(MAX_DUB_PLAYBACK_RATE, Math.max(MIN_DUB_PLAYBACK_RATE, targetRate));
  audio.playbackRate = clampedRate;
  if ('preservesPitch' in audio) {
    (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
  }
}

/**
 * Synchronizes live trilingual captions (ES / EN / ZH) and optional English/Mandarin
 * neural male voice dubbing with the currently active hero `<video>` element.
 */
export function useHeroMediaSync({
  language,
  soundOn,
  volume,
  hidden,
}: UseHeroMediaSyncOptions): HeroMediaSyncState {
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const [activeSubtitle, setActiveSubtitle] = useState<string | null>(null);
  const [dubUrl, setDubUrl] = useState<string | null>(() => getCachedHeroDubUrl(language));

  const dubAudioRef = useRef<HTMLAudioElement | null>(null);
  const dubStartedForRunRef = useRef(false);
  const lastVideoTimeRef = useRef(0);

  const languageRef = useRef(language);
  languageRef.current = language;
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;

  useEffect(() => subscribeHeroVideoElement(setVideoEl), []);

  // Preload English or Mandarin neural male voiceover whenever selected
  useEffect(() => {
    if (language === 'es') {
      setDubUrl(null);
      return;
    }

    const cached = getCachedHeroDubUrl(language);
    if (cached) {
      setDubUrl(cached);
      return;
    }

    let cancelled = false;
    setDubUrl(null);
    void preloadHeroDub(language).then((url) => {
      if (!cancelled) {
        setDubUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  // Create and manage the dubbed <audio> element for English/Mandarin voiceover
  useEffect(() => {
    if (!dubUrl || language === 'es') {
      if (dubAudioRef.current) {
        dubAudioRef.current.pause();
        dubAudioRef.current.src = '';
        dubAudioRef.current = null;
      }
      dubStartedForRunRef.current = false;
      setHeroDubMutingVideo(false);
      if (videoEl) {
        videoEl.muted = !soundOnRef.current || volumeRef.current <= 0;
      }
      return;
    }

    const audio = new Audio(dubUrl);
    audio.preload = 'auto';
    audio.volume = toMediaVolume(volumeRef.current);
    const handleMetadata = () => calibrateDubPlaybackRate(audio);
    audio.addEventListener('loadedmetadata', handleMetadata);
    if (audio.readyState >= 1) {
      calibrateDubPlaybackRate(audio);
    }
    dubAudioRef.current = audio;
    dubStartedForRunRef.current = false;

    return () => {
      audio.removeEventListener('loadedmetadata', handleMetadata);
      audio.pause();
      audio.src = '';
      if (dubAudioRef.current === audio) {
        dubAudioRef.current = null;
      }
      dubStartedForRunRef.current = false;
      setHeroDubMutingVideo(false);
    };
  }, [dubUrl, language, videoEl]);

  // Keep dub audio volume and mute/pause state responsive to UI controls
  useEffect(() => {
    const audio = dubAudioRef.current;
    const isDubLanguage = language !== 'es' && Boolean(audio);

    if (audio) {
      audio.volume = toMediaVolume(volume);
      if (hidden || !soundOn || volume <= 0) {
        audio.pause();
      }
    }

    if (!isDubLanguage || hidden || !soundOn || volume <= 0) {
      setHeroDubMutingVideo(false);
      if (videoEl) {
        videoEl.muted = hidden || !soundOn || volume <= 0;
      }
    }
  }, [language, soundOn, volume, hidden, dubUrl, videoEl]);

  // Synchronize timed captions + English/Mandarin voiceover with live video playback
  useEffect(() => {
    if (!videoEl) {
      setActiveSubtitle(null);
      return;
    }

    let rafId = 0;

    const syncFrame = () => {
      const t = videoEl.currentTime;
      const isHidden = hiddenRef.current;
      const lang = languageRef.current;
      const audio = dubAudioRef.current;
      const wantDub = lang !== 'es' && Boolean(audio) && soundOnRef.current && volumeRef.current > 0 && !isHidden;

      // Detect replay/seek back to start so dubbing restarts cleanly from the beginning
      if (t + 0.25 < lastVideoTimeRef.current) {
        dubStartedForRunRef.current = false;
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      }
      lastVideoTimeRef.current = t;

      // Update live caption text
      if (isHidden || videoEl.ended || (videoEl.paused && t < 0.1)) {
        setActiveSubtitle(null);
      } else {
        const nextCue = getActiveHeroCue(t, lang);
        setActiveSubtitle((prev) => (prev === nextCue ? prev : nextCue));
      }

      // Coordinate English/Mandarin dub audio with the video timeline
      if (wantDub && audio) {
        audio.volume = toMediaVolume(volumeRef.current);

        if (videoEl.paused) {
          if (!videoEl.ended) {
            audio.pause();
          }
          setHeroDubMutingVideo(false);
        } else if (t < SPEECH_MUTE_LEAD_SEC) {
          // Keep original holographic projector materialization whoosh audible (0.0s–0.72s)
          setHeroDubMutingVideo(false);
          videoEl.muted = false;
          if (!audio.paused) {
            audio.pause();
            audio.currentTime = 0;
          }
          dubStartedForRunRef.current = false;
        } else {
          // Mute Spanish dialogue on the video and play synchronized English/Mandarin dub
          setHeroDubMutingVideo(true);
          videoEl.muted = true;

          if (t >= HERO_SPEECH_START_SEC && !dubStartedForRunRef.current) {
            dubStartedForRunRef.current = true;
            calibrateDubPlaybackRate(audio);
            const rate = audio.playbackRate || 1;
            const targetOffset = Math.max(0, (t - HERO_SPEECH_START_SEC) * rate);
            if (!audio.duration || targetOffset < audio.duration - 0.15) {
              try {
                audio.currentTime = targetOffset;
              } catch {
                // Ignore seek before metadata
              }
              audio.play().catch(() => {
                // If browser blocks dub autoplay before user gesture, keep video muted & captions visible
                dubStartedForRunRef.current = false;
              });
            }
          }
        }
      } else {
        if (audio && !audio.paused && (isHidden || !soundOnRef.current || volumeRef.current <= 0 || lang === 'es')) {
          audio.pause();
        }
        setHeroDubMutingVideo(false);
      }
    };

    const tick = () => {
      syncFrame();
      if (!videoEl.paused && !videoEl.ended) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePause = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      syncFrame();
    };

    const handleSeeked = () => {
      const audio = dubAudioRef.current;
      if (videoEl.currentTime < HERO_SPEECH_START_SEC) {
        dubStartedForRunRef.current = false;
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      }
      syncFrame();
    };

    const handleEnded = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setActiveSubtitle(null);
      setHeroDubMutingVideo(false);
    };

    syncFrame();
    if (!videoEl.paused && !videoEl.ended) {
      startLoop();
    }

    videoEl.addEventListener('play', startLoop);
    videoEl.addEventListener('playing', startLoop);
    videoEl.addEventListener('timeupdate', syncFrame);
    videoEl.addEventListener('pause', handlePause);
    videoEl.addEventListener('seeked', handleSeeked);
    videoEl.addEventListener('ended', handleEnded);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      videoEl.removeEventListener('play', startLoop);
      videoEl.removeEventListener('playing', startLoop);
      videoEl.removeEventListener('timeupdate', syncFrame);
      videoEl.removeEventListener('pause', handlePause);
      videoEl.removeEventListener('seeked', handleSeeked);
      videoEl.removeEventListener('ended', handleEnded);
    };
  }, [videoEl, dubUrl, language, soundOn, volume, hidden]);

  return {
    activeSubtitle,
    dubReady: language === 'es' || Boolean(dubUrl),
  };
}
