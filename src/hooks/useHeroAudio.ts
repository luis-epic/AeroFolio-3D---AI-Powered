import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_MEDIA } from '../config/constants';
import type { AudioController } from '../types';
import {
  DEFAULT_HERO_VOLUME,
  getHeroVolume,
  hasHeroVideo,
  isHeroAudioAudible,
  playHeroWithSound,
  setHeroVolume,
  unmuteHeroInPlace,
} from '../utils/heroPlayer';

interface UseHeroAudioOptions {
  appReady: boolean;
  onStartPlayback?: () => void;
  onPlaybackEnded?: () => void;
}

export interface UseHeroAudioResult {
  controller: AudioController;
  setHeroPlaying: (playing: boolean) => void;
  stopSound: () => void;
  handleVideoEnded: () => void;
  resetForModeSwitch: () => void;
}

const getInitialVolume = (): number => {
  const saved = getHeroVolume();
  if (saved > 0) return saved;
  return setHeroVolume(DEFAULT_HERO_VOLUME);
};

/**
 * Manages hero video audio state, volume persistence, and browser autoplay first-gesture unlock.
 */
export function useHeroAudio({
  appReady,
  onStartPlayback,
  onPlaybackEnded,
}: UseHeroAudioOptions): UseHeroAudioResult {
  const [soundOn, setSoundOn] = useState<boolean>(() => HERO_MEDIA.hasAudio);
  const [volume, setVolumeState] = useState<number>(getInitialVolume);
  const [heroEnded, setHeroEnded] = useState(false);
  const [heroPlaying, setHeroPlaying] = useState(false);

  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const heroEndedRef = useRef(heroEnded);
  heroEndedRef.current = heroEnded;
  const appReadyRef = useRef(appReady);
  appReadyRef.current = appReady;
  const userMutedRef = useRef(false);

  const startSound = useCallback(() => {
    userMutedRef.current = false;
    onStartPlayback?.();
    if (getHeroVolume() <= 0) {
      setVolumeState(setHeroVolume(DEFAULT_HERO_VOLUME));
    }
    playHeroWithSound();
    setSoundOn(true);
    setHeroEnded(false);
  }, [onStartPlayback]);

  // If browser autoplay policy forced muted startup, unmute in place on the first gesture
  useEffect(() => {
    if (!HERO_MEDIA.hasAudio) return;

    const events = ['pointerdown', 'touchstart', 'click', 'keydown'] as const;
    const onFirstGesture = (event: Event) => {
      if (userMutedRef.current) return;
      const onSoundToggle =
        event.target instanceof Element &&
        event.target.closest('[data-sound-toggle], [data-volume-control]');
      if (onSoundToggle) return;
      if (!appReadyRef.current || !hasHeroVideo() || heroEndedRef.current) return;

      if (!soundOnRef.current || !isHeroAudioAudible()) {
        if (getHeroVolume() <= 0) {
          setVolumeState(setHeroVolume(DEFAULT_HERO_VOLUME));
        }
        unmuteHeroInPlace();
        setSoundOn(true);
      }
    };

    events.forEach((name) => window.addEventListener(name, onFirstGesture, true));
    return () => events.forEach((name) => window.removeEventListener(name, onFirstGesture, true));
  }, []);

  const onToggleSound = useCallback(() => {
    if (soundOnRef.current && !heroEndedRef.current) {
      userMutedRef.current = true;
      setSoundOn(false);
    } else {
      userMutedRef.current = false;
      if (getHeroVolume() <= 0) {
        setVolumeState(setHeroVolume(DEFAULT_HERO_VOLUME));
      }
      startSound();
    }
  }, [startSound]);

  const onChangeVolume = useCallback((nextVolume: number) => {
    const clamped = setHeroVolume(nextVolume);
    setVolumeState(clamped);
    if (clamped <= 0) {
      userMutedRef.current = true;
      setSoundOn(false);
      return;
    }
    userMutedRef.current = false;
    if (!soundOnRef.current || !isHeroAudioAudible()) {
      unmuteHeroInPlace();
      setSoundOn(true);
      setHeroEnded(false);
    }
  }, []);

  const stopSound = useCallback(() => setSoundOn(false), []);

  const handleVideoEnded = useCallback(() => {
    setHeroEnded(true);
    setSoundOn(false);
    onPlaybackEnded?.();
  }, [onPlaybackEnded]);

  const resetForModeSwitch = useCallback(() => {
    setHeroPlaying(false);
    userMutedRef.current = false;
    if (getHeroVolume() <= 0) {
      setVolumeState(setHeroVolume(DEFAULT_HERO_VOLUME));
    }
    setSoundOn(HERO_MEDIA.hasAudio);
    setHeroEnded(false);
  }, []);

  return {
    controller: {
      soundOn,
      volume,
      heroEnded,
      heroPlaying,
      onToggleSound,
      onChangeVolume,
    },
    setHeroPlaying,
    stopSound,
    handleVideoEnded,
    resetForModeSwitch,
  };
}
