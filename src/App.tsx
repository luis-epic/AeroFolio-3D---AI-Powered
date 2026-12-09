import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ErrorBoundary from './components/common/ErrorBoundary';
import HeroVideo from './components/common/HeroVideo';
import GlobalLoader, { type LoadingStage } from './components/common/Loader';
import Overlay from './components/overlay/Overlay';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { useCameraTour } from './hooks/useCameraTour';
import { useDocumentSeo } from './hooks/useDocumentSeo';
import { useHeroAudio } from './hooks/useHeroAudio';
import type { LibraryController, Section } from './types';
import { startEarlyAssetPreload } from './utils/assetPreloader';
import type { CameraBridge } from './utils/cameraTourStore';
import {
  DEFAULT_GALLERY_ASSIGNMENTS,
  clearGalleryAssignments,
  loadGalleryAssignments,
  saveGalleryAssignments,
  swapArtworkToSlot,
} from './data/galleryArtworks';

// Code-split the WebGL layer so Hero copy and Navigation paint immediately.
const Scene = lazy(() => import('./components/scene/Scene'));

const LITE_PARAM = 'view';
const readLiteMode = (): boolean =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get(LITE_PARAM) === 'lite';

if (typeof window !== 'undefined') {
  startEarlyAssetPreload(readLiteMode());
}

const AppContent: React.FC = () => {
  const { t, language } = useLanguage();

  const [activeSection, setActiveSection] = useState<Section>('home');
  useDocumentSeo(language, activeSection);
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);
  const [galleryAssignments, setGalleryAssignments] = useState<Record<string, string>>(
    loadGalleryAssignments
  );
  const [libraryBrowse3D, setLibraryBrowse3D] = useState<boolean>(false);

  const [liteMode, setLiteMode] = useState(readLiteMode);
  const liteModeRef = useRef(liteMode);
  liteModeRef.current = liteMode;

  const [appReady, setAppReady] = useState(false);
  const [loadState, setLoadState] = useState<{ progress: number; stage: LoadingStage }>(() => ({
    progress: 10,
    stage: readLiteMode() ? 'video' : 'bundle',
  }));

  const cameraBridgeRef = useRef<CameraBridge | null>(null);

  const handleTourStart = useCallback(() => {
    setSelectedBookId(null);
    setSelectedArtworkId(null);
    setLibraryBrowse3D(false);
    setActiveSection('home');
  }, []);

  const {
    controller: tourController,
    startTour,
    stopTour,
    setStopIndex: setTourStopIndex,
    setPlaying: setTourPlaying,
  } = useCameraTour({
    cameraBridgeRef,
    onTourStart: handleTourStart,
  });

  const handleAudioStart = useCallback(() => {
    stopTour();
    setSelectedBookId(null);
    setSelectedArtworkId(null);
    setLibraryBrowse3D(false);
    setActiveSection('home');
  }, [stopTour]);

  const handleAudioPlaybackEnded = useCallback(() => {
    if (!liteModeRef.current && activeSectionRef.current === 'home') {
      startTour();
    }
  }, [startTour]);

  const {
    controller: audioController,
    setHeroPlaying,
    stopSound,
    handleVideoEnded,
    resetForModeSwitch,
  } = useHeroAudio({
    appReady,
    onStartPlayback: handleAudioStart,
    onPlaybackEnded: handleAudioPlaybackEnded,
  });

  useEffect(() => {
    startEarlyAssetPreload(liteMode);
  }, [liteMode]);

  useEffect(() => {
    if (activeSection !== 'home' || selectedBookId !== null || selectedArtworkId !== null) {
      setHeroPlaying(false);
    }
    if (activeSection !== 'library') {
      setLibraryBrowse3D(false);
    }
  }, [activeSection, selectedBookId, selectedArtworkId, setHeroPlaying]);

  const handleCloseOverlay = useCallback(() => {
    React.startTransition(() => {
      setSelectedBookId(null);
      setSelectedArtworkId(null);
      setLibraryBrowse3D(false);
      setActiveSection('home');
    });
  }, []);

  const handleNavigateOverlay = useCallback(
    (section: Section) => {
      stopTour();
      setSelectedBookId(null);
      setSelectedArtworkId(null);
      setLibraryBrowse3D(section === 'library' && !liteModeRef.current);
      setActiveSection(section);
    },
    [stopTour]
  );

  const handleNavigateScene = useCallback(
    (section: Section) => {
      stopTour();
      setSelectedBookId(null);
      setSelectedArtworkId(null);
      setActiveSection(section);
    },
    [stopTour]
  );

  const handleSelectBook = useCallback(
    (bookId: string) => {
      stopTour();
      setSelectedArtworkId(null);
      setSelectedBookId(bookId);
    },
    [stopTour]
  );

  const handleCloseBook = useCallback(() => {
    setSelectedBookId(null);
  }, []);

  const handleSelectArtwork = useCallback(
    (artworkId: string) => {
      stopTour();
      setSelectedBookId(null);
      setSelectedArtworkId(artworkId);
    },
    [stopTour]
  );

  const handleCloseArtwork = useCallback(() => {
    setSelectedArtworkId(null);
  }, []);

  const handleMoveArtworkToSlot = useCallback((artworkId: string, targetSlotId: string) => {
    setGalleryAssignments((prev) => {
      const next = swapArtworkToSlot(prev, artworkId, targetSlotId);
      saveGalleryAssignments(next);
      return next;
    });
  }, []);

  const handleResetGalleryLayout = useCallback(() => {
    clearGalleryAssignments();
    setGalleryAssignments({ ...DEFAULT_GALLERY_ASSIGNMENTS });
  }, []);

  const libraryController = useMemo<LibraryController>(
    () => ({
      selectedBookId,
      browse3D: libraryBrowse3D,
      onSelectBook: handleSelectBook,
      onCloseBook: handleCloseBook,
      onSetBrowse3D: setLibraryBrowse3D,
    }),
    [selectedBookId, libraryBrowse3D, handleSelectBook, handleCloseBook]
  );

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
    setSelectedBookId(null);
    setSelectedArtworkId(null);
    setLibraryBrowse3D(false);
    setLoadState({ progress: 12, stage: 'video' });
    resetForModeSwitch();
    setLiteMode((current) => {
      const next = !current;
      const url = new URL(window.location.href);
      if (next) url.searchParams.set(LITE_PARAM, 'lite');
      else url.searchParams.delete(LITE_PARAM);
      window.history.replaceState(null, '', url);
      return next;
    });
  }, [resetForModeSwitch]);

  const videoPaused =
    activeSection !== 'home' ||
    selectedBookId !== null ||
    selectedArtworkId !== null ||
    !appReady;
  const heroVideo = (
    <HeroVideo
      paused={videoPaused}
      soundOn={audioController.soundOn}
      volume={audioController.volume}
      onSoundEnd={stopSound}
      onEnded={handleVideoEnded}
      onMediaReady={handleSceneReady}
      onLoadProgress={(pct) => handleLoadProgress(pct, 'video')}
      onPlayingChange={setHeroPlaying}
    />
  );

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#02050d]">
      <GlobalLoader
        ready={appReady}
        progress={loadState.progress}
        stage={loadState.stage}
        liteMode={liteMode}
      />

      {/* Keep all UI and visuals concealed behind the loading curtain until fully loaded */}
      <div
        aria-hidden={!appReady}
        className={`relative h-full w-full transition-opacity duration-500 ease-out ${
          appReady ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Subtle cinema vignette frame */}
        <div className="vignette pointer-events-none" />

        <Overlay
          activeSection={activeSection}
          onClose={handleCloseOverlay}
          setActiveSection={handleNavigateOverlay}
          library={libraryController}
          selectedArtworkId={selectedArtworkId}
          galleryAssignments={galleryAssignments}
          onSelectArtwork={handleSelectArtwork}
          onMoveArtworkToSlot={handleMoveArtworkToSlot}
          onResetGalleryLayout={handleResetGalleryLayout}
          onCloseArtwork={handleCloseArtwork}
          audio={audioController}
          tour={tourController}
          liteMode={liteMode}
          onToggleLiteMode={toggleLiteMode}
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
                    className="h-full w-full bg-[#02050d]"
                  />
                }
              >
                <Scene
                  activeSection={activeSection}
                  setActiveSection={handleNavigateScene}
                  selectedBookId={selectedBookId}
                  onSelectBook={handleSelectBook}
                  selectedArtworkId={selectedArtworkId}
                  galleryAssignments={galleryAssignments}
                  onSelectArtwork={handleSelectArtwork}
                  labels={t.labels}
                  videoPaused={videoPaused}
                  soundOn={audioController.soundOn}
                  volume={audioController.volume}
                  onSoundEnd={stopSound}
                  onVideoEnded={handleVideoEnded}
                  cameraBridgeRef={cameraBridgeRef}
                  tourActive={tourController.active}
                  tourPlaying={tourController.playing}
                  tourLoop={tourController.loop}
                  tourStopIndex={tourController.stopIndex}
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
