import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { HERO_MEDIA } from './constants';
import {
  DEFAULT_HERO_VOLUME,
  getHeroVolume,
  hasHeroVideo,
  isHeroAudioAudible,
  playHeroWithSound,
  setHeroVolume,
  unmuteHeroInPlace,
} from './utils/heroPlayer';
import { Section } from './types';
import { startEarlyAssetPreload } from './utils/assetPreloader';
import Overlay from './components/Overlay';
import HeroVideo from './components/HeroVideo';
import ErrorBoundary from './components/ErrorBoundary';
import GlobalLoader, { type LoadingStage } from './components/Loader';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { DEFAULT_TOUR_STOPS, type CameraBridge } from './utils/cameraTourStore';

// Code-split the WebGL layer so Hero copy and Navigation paint immediately.
const Scene = lazy(() => import('./components/Scene'));

const canAutoStartSound = (): boolean =>
  HERO_MEDIA.hasAudio &&
  typeof window !== 'undefined' &&
  !window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches;

const LITE_PARAM = 'view';
const readLiteMode = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get(LITE_PARAM) === 'lite';

if (typeof window !== 'undefined') {
  startEarlyAssetPreload(readLiteMode());
}

const AppContent: React.FC = () => {
  const [activeSection, setActiveSection] = useState<Section>('home');
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const [soundOn, setSoundOn] = useState(canAutoStartSound);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  const [heroVolume, setHeroVolumeState] = useState<number>(() => getHeroVolume());
  const [heroEnded, setHeroEnded] = useState(false);
  const heroEndedRef = useRef(heroEnded);
  heroEndedRef.current = heroEnded;

  const [liteMode, setLiteMode] = useState(readLiteMode);
  const liteModeRef = useRef(liteMode);
  liteModeRef.current = liteMode;

  useEffect(() => {
    startEarlyAssetPreload(liteMode);
  }, [liteMode]);

  const [tourActive, setTourActive] = useState(false);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [tourLoop, setTourLoop] = useState(true);
  const [tourStopIndex, setTourStopIndex] = useState(0);
  const cameraBridgeRef = useRef<CameraBridge | null>(null);

  const [appReady, setAppReady] = useState(false);
  const appReadyRef = useRef(appReady);
  appReadyRef.current = appReady;
  const [loadState, setLoadState] = useState<{ progress: number; stage: LoadingStage }>({
    progress: 12,
    stage: 'bundle',
  });

  const { t } = useLanguage();

  const handleToggleTourActive = useCallback(() => {
    setTourActive((prev) => {
      const next = !prev;
      if (next) {
        setActiveSection('home');
        setTourStopIndex(0);
        setTourPlaying(true);
      } else {
        setTourPlaying(false);
      }
      return next;
    });
  }, []);

  const handleExitTour = useCallback(() => {
    setTourActive(false);
    setTourPlaying(false);
  }, []);

  const handleToggleTourPlay = useCallback(() => {
    setTourPlaying((p) => !p);
  }, []);

  const handleToggleTourLoop = useCallback(() => {
    setTourLoop((l) => !l);
  }, []);

  const handleSelectTourStop = useCallback(
    (idx: number) => {
      const count = DEFAULT_TOUR_STOPS.length;
      if (count === 0) return;
      const safe = ((idx % count) + count) % count;
      setTourStopIndex(safe);
      if (!tourPlaying) {
        const stop = DEFAULT_TOUR_STOPS[safe];
        if (stop) cameraBridgeRef.current?.flyToPose(stop, true);
      }
    },
    [tourPlaying]
  );

  useEffect(() => {
    if (!tourActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') {
        setTourActive(false);
        setTourPlaying(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setTourPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tourActive]);

  const startSound = useCallback(() => {
    setTourActive(false);
    setTourPlaying(false);
    setActiveSection('home');
    playHeroWithSound();
    setSoundOn(true);
    setHeroEnded(false);
  }, []);

  useEffect(() => {
    if (!HERO_MEDIA.hasAudio) return;

    const events = ['click', 'touchend', 'keydown'] as const;
    const disarm = () => events.forEach((name) => window.removeEventListener(name, onFirstGesture, true));
    const onFirstGesture = (event: Event) => {
      const onSoundToggle =
        event.target instanceof Element &&
        event.target.closest('[data-sound-toggle], [data-video-control], [data-volume-control]');
      if (onSoundToggle) {
        disarm();
        return;
      }
      if (!appReadyRef.current || !hasHeroVideo()) return;
      disarm();
      if ((!soundOnRef.current || !isHeroAudioAudible()) && !heroEndedRef.current) {
        startSound();
      }
    };

    events.forEach((name) => window.addEventListener(name, onFirstGesture, true));
    return disarm;
  }, [startSound]);

  const handleCloseOverlay = () => {
    React.startTransition(() => {
      setActiveSection('home');
    });
  };

  const toggleSound = useCallback(() => {
    if (soundOnRef.current && !heroEndedRef.current) {
      setSoundOn(false);
    } else {
      if (getHeroVolume() <= 0) {
        setHeroVolumeState(setHeroVolume(DEFAULT_HERO_VOLUME));
      }
      startSound();
    }
  }, [startSound]);

  const handleChangeVolume = useCallback((nextVolume: number) => {
    const clamped = setHeroVolume(nextVolume);
    setHeroVolumeState(clamped);
    if (clamped <= 0) {
      setSoundOn(false);
      return;
    }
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
    if (!liteModeRef.current && activeSectionRef.current === 'home') {
      setTourStopIndex(0);
      setTourActive(true);
      setTourPlaying(true);
    }
  }, []);

  const handleLoadProgress = useCallback((progress: number, stage: LoadingStage) => {
    setLoadState((prev) =>
      prev.progress === progress && prev.stage === stage ? prev : { progress, stage }
    );
  }, []);

  const handleSceneReady = useCallback(() => {
    setLoadState({ progress: 100, stage: 'ready' });
    setAppReady(true);
  }, []);

  const toggleLiteMode = useCallback(() => {
    setAppReady(false);
    setLoadState({ progress: 18, stage: 'video' });
    setLiteMode((current) => {
      const next = !current;
      const url = new URL(window.location.href);
      if (next) url.searchParams.set(LITE_PARAM, 'lite');
      else url.searchParams.delete(LITE_PARAM);
      window.history.replaceState(null, '', url);
      return next;
    });
    setHeroEnded(false);
  }, []);

  const videoPaused = activeSection !== 'home' || !appReady;
  const heroVideo = (
    <HeroVideo
      paused={videoPaused}
      soundOn={soundOn}
      volume={heroVolume}
      onSoundEnd={stopSound}
      onEnded={handleVideoEnded}
      onMediaReady={handleSceneReady}
    />
  );

  return (
    <div className="relative w-full h-screen bg-[#02050d]">
      <GlobalLoader
        ready={appReady}
        progress={loadState.progress}
        stage={loadState.stage}
        liteMode={liteMode}
      />

      {/* Subtle cinema vignette frame */}
      <div className="vignette pointer-events-none" />

      <Overlay
        activeSection={activeSection}
        onClose={handleCloseOverlay}
        setActiveSection={(sec) => {
          setTourActive(false);
          setTourPlaying(false);
          setActiveSection(sec);
        }}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        volume={heroVolume}
        onChangeVolume={handleChangeVolume}
        heroEnded={heroEnded}
        liteMode={liteMode}
        onToggleLiteMode={toggleLiteMode}
        tourActive={tourActive}
        tourPlaying={tourPlaying}
        tourLoop={tourLoop}
        tourStopIndex={tourStopIndex}
        onToggleTourActive={handleToggleTourActive}
        onToggleTourPlay={handleToggleTourPlay}
        onToggleTourLoop={handleToggleTourLoop}
        onSelectTourStop={handleSelectTourStop}
        onExitTour={handleExitTour}
      />

      <div className="absolute inset-0 z-0">
        {liteMode ? (
          heroVideo
        ) : (
          <ErrorBoundary fallback={heroVideo}>
            <Suspense
              fallback={
                <div
                  aria-hidden="true"
                  className="h-full w-full"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 68% 42%, rgba(0, 229, 255, 0.14), transparent 48%), linear-gradient(180deg, #02050d 0%, #071124 100%)',
                  }}
                />
              }
            >
              <Scene
                activeSection={activeSection}
                setActiveSection={(sec) => {
                  setTourActive(false);
                  setTourPlaying(false);
                  setActiveSection(sec);
                }}
                labels={t.labels}
                videoPaused={videoPaused}
                soundOn={soundOn}
                volume={heroVolume}
                onSoundEnd={stopSound}
                onVideoEnded={handleVideoEnded}
                cameraBridgeRef={cameraBridgeRef}
                tourActive={tourActive}
                tourPlaying={tourPlaying}
                tourLoop={tourLoop}
                tourStopIndex={tourStopIndex}
                onTourStopChange={setTourStopIndex}
                onTourPlayingChange={setTourPlaying}
                appReady={appReady}
                onLoadProgress={handleLoadProgress}
                onSceneReady={handleSceneReady}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
};

export default App;
