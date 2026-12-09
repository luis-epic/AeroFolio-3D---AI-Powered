import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useGitHubProfile } from '../../hooks/useGitHubProfile';
import type { AudioController, LibraryController, Section, TourController } from '../../types';
import { DEFAULT_TOUR_STOPS } from '../../utils/cameraTourStore';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';
import CameraTourBar from './CameraTourBar';
import Hero from './Hero';
import Navigation from './Navigation';
import TopControls from './TopControls';

import { CERTIFICATES_BOOK_ID } from '../../data/certificates';

const Projects = lazy(() => import('./Projects').then((m) => ({ default: m.Projects })));
const LibraryModal = lazy(() =>
  import('./LibraryModal').then((m) => ({ default: m.LibraryModal }))
);
const InteractiveBookReader = lazy(() =>
  import('./InteractiveBookReader').then((m) => ({ default: m.InteractiveBookReader }))
);
const CertificatesBookReader = lazy(() =>
  import('./CertificatesBookReader').then((m) => ({ default: m.CertificatesBookReader }))
);
const ArtworkLightbox = lazy(() =>
  import('./ArtworkLightbox').then((m) => ({ default: m.ArtworkLightbox }))
);
const AboutChatPanel = lazy(() => import('./AboutChatPanel'));
const ContactPanel = lazy(() => import('./ContactPanel'));

const GITHUB_USERNAME = 'luis-epic';

interface OverlayProps {
  activeSection: Section;
  onClose: () => void;
  setActiveSection: (section: Section) => void;
  library: LibraryController;
  selectedArtworkId: string | null;
  galleryAssignments: Record<string, string>;
  onSelectArtwork: (artworkId: string) => void;
  onMoveArtworkToSlot: (artworkId: string, targetSlotId: string) => void;
  onResetGalleryLayout: () => void;
  onCloseArtwork: () => void;
  audio: AudioController;
  tour: TourController;
  liteMode: boolean;
  onToggleLiteMode: () => void;
}

const Overlay: React.FC<OverlayProps> = ({
  activeSection,
  onClose,
  setActiveSection,
  library,
  selectedArtworkId,
  galleryAssignments,
  onSelectArtwork,
  onMoveArtworkToSlot,
  onResetGalleryLayout,
  onCloseArtwork,
  audio,
  tour,
  liteMode,
  onToggleLiteMode,
}) => {
  const [visible, setVisible] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const { t, language, setLanguage } = useLanguage();

  const shouldLoadGitHub = activeSection === 'about' || activeSection === 'contact';
  const { profile: githubData, error: githubError } = useGitHubProfile(
    GITHUB_USERNAME,
    shouldLoadGitHub
  );

  const showSectionModal =
    activeSection !== 'home' &&
    library.selectedBookId === null &&
    selectedArtworkId === null &&
    !(activeSection === 'library' && library.browse3D && !liteMode);

  // Close active modal on Escape (when book reader or artwork lightbox is not handling Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        library.selectedBookId === null &&
        selectedArtworkId === null &&
        activeSection !== 'home'
      ) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection, onClose, library.selectedBookId, selectedArtworkId]);

  useEffect(() => {
    if (showSectionModal) {
      const timer = window.setTimeout(() => setVisible(true), 180);
      return () => window.clearTimeout(timer);
    }
    setVisible(false);
    if (activeSection === 'home' && typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [showSectionModal, activeSection]);

  const toggleLanguage = () => {
    React.startTransition(() => {
      if (language === 'en') setLanguage('es');
      else if (language === 'es') setLanguage('zh');
      else setLanguage('en');
    });
  };

  const handleNav = (section: Section) => {
    React.startTransition(() => {
      if (section === 'home') {
        onClose();
        window.dispatchEvent(new CustomEvent('reset-camera'));
      } else {
        setActiveSection(section);
      }
    });
  };

  const handleAskAIFromLibrary = (notebookPrompt: string) => {
    library.onCloseBook();
    setPendingAiPrompt(notebookPrompt);
    setActiveSection('about');
  };

  const browseCopy =
    language === 'es'
      ? { hint: 'Haz clic en un libro 3D para abrirlo', catalog: 'Ver catálogo completo' }
      : language === 'zh'
        ? { hint: '点击任意 3D 书籍即可翻阅笔记', catalog: '查看完整目录' }
        : { hint: 'Click any 3D book to open its notes', catalog: 'Open full catalog' };

  const modalFallback = (
    <div className="flex flex-1 items-center justify-center text-xs text-slate-400">
      Loading...
    </div>
  );

  return (
    <>
      {/* Solid focus dimmer (zero backdrop-blur stall over WebGL) */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-[#02050d]/72 transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <Hero
        hidden={
          activeSection !== 'home' ||
          tour.active ||
          library.selectedBookId !== null ||
          selectedArtworkId !== null
        }
        copy={t.home}
        soundOn={audio.soundOn}
        heroEnded={audio.heroEnded}
        heroPlaying={audio.heroPlaying}
        onToggleSound={audio.onToggleSound}
        volume={audio.volume}
        onChangeVolume={audio.onChangeVolume}
        liteMode={liteMode}
      />

      <TopControls
        language={language}
        onToggleLanguage={toggleLanguage}
        liteMode={liteMode}
        onToggleLiteMode={onToggleLiteMode}
        tourActive={tour.active}
        onToggleTourActive={tour.onToggleActive}
        viewLabels={t.home.cta}
        hideOnMobile={
          activeSection !== 'home' ||
          library.selectedBookId !== null ||
          selectedArtworkId !== null
        }
      />

      {tour.active && !liteMode && (
        <CameraTourBar
          stops={DEFAULT_TOUR_STOPS}
          currentIndex={tour.stopIndex}
          playing={tour.playing}
          loop={tour.loop}
          onTogglePlay={tour.onTogglePlay}
          onPrev={() =>
            tour.onSelectStop(
              (tour.stopIndex - 1 + DEFAULT_TOUR_STOPS.length) %
                Math.max(1, DEFAULT_TOUR_STOPS.length)
            )
          }
          onNext={() =>
            tour.onSelectStop((tour.stopIndex + 1) % Math.max(1, DEFAULT_TOUR_STOPS.length))
          }
          onToggleLoop={tour.onToggleLoop}
          onExit={tour.onExit}
        />
      )}

      {/* Subtle floating guide when exploring the interactive 3D books in the library */}
      {activeSection === 'library' &&
        library.browse3D &&
        !library.selectedBookId &&
        !selectedArtworkId &&
        !liteMode && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.6rem+env(safe-area-inset-bottom,0px))] z-20 flex justify-center px-4 md:bottom-24">
          <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-white/12 bg-[#070b14]/94 px-4 py-2 text-xs text-slate-200 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span className="whitespace-nowrap">{browseCopy.hint}</span>
            <span aria-hidden="true" className="h-3.5 w-px bg-white/12" />
            <button
              type="button"
              onClick={() => {
                playClickSound();
                library.onSetBrowse3D(false);
              }}
              onMouseEnter={playHoverSound}
              className="font-medium text-cyan-300 whitespace-nowrap transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:underline"
            >
              {browseCopy.catalog}
            </button>
          </div>
        </div>
      )}

      <Navigation
        activeSection={activeSection}
        onNavigate={handleNav}
        labels={t.labels}
        nextLabel={t.home.cta.next}
        hidden={
          (tour.active && !liteMode) ||
          library.selectedBookId !== null ||
          selectedArtworkId !== null
        }
      />

      {/* Immersive Open-Book Reader Overlay (Vol. I–V NotebookLM or Vol. VI Certifications Codex) */}
      {library.selectedBookId && (
        <Suspense fallback={null}>
          {library.selectedBookId === CERTIFICATES_BOOK_ID ? (
            <CertificatesBookReader
              onSelectBook={library.onSelectBook}
              onClose={library.onCloseBook}
              onAskAI={handleAskAIFromLibrary}
            />
          ) : (
            <InteractiveBookReader
              bookId={library.selectedBookId}
              onSelectBook={library.onSelectBook}
              onClose={library.onCloseBook}
              onAskAI={handleAskAIFromLibrary}
            />
          )}
        </Suspense>
      )}

      {/* Museum Lightbox Overlay for all 10 unified paintings with interactive wall placement */}
      {selectedArtworkId && (
        <Suspense fallback={null}>
          <ArtworkLightbox
            artworkId={selectedArtworkId}
            assignments={galleryAssignments}
            onSelectArtwork={onSelectArtwork}
            onMoveArtworkToSlot={onMoveArtworkToSlot}
            onResetGalleryLayout={onResetGalleryLayout}
            onClose={onCloseArtwork}
            onNavigateSection={setActiveSection}
          />
        </Suspense>
      )}

      {/* Focused Section Modal Stage (Mobile Bottom Sheet -> Desktop Centered Stage) */}
      <div
        className={`absolute inset-0 z-20 flex items-end justify-center pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(3.75rem+env(safe-area-inset-bottom,0px))] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:items-center md:pt-16 md:pb-24 ${
          visible
            ? 'pointer-events-auto translate-y-0 opacity-100 md:scale-100'
            : 'pointer-events-none translate-y-4 opacity-0 md:translate-y-0 md:scale-[0.98]'
        }`}
      >
        <div className="relative flex h-full w-full flex-col px-0 md:max-h-[720px] md:max-w-5xl md:px-10">
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#070b14]/98 shadow-[0_-12px_40px_rgba(0,0,0,0.75)] md:flex-row md:rounded-2xl md:border md:border-white/12 md:bg-[#070b14]/96 md:shadow-[0_16px_48px_rgba(0,0,0,0.72)]">
            {/* Mobile sheet handle */}
            <div aria-hidden="true" className="flex shrink-0 justify-center pt-2.5 pb-0.5 md:hidden">
              <span className="h-1 w-10 rounded-full bg-white/18" />
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                playClickSound();
              }}
              onMouseEnter={playHoverSound}
              aria-label="Close panel"
              className="absolute top-3 right-3 z-50 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors duration-150 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 md:top-4 md:right-4 md:h-10 md:w-10"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>

            {activeSection === 'projects' && (
              <div className="animate-panel-enter flex min-h-0 flex-1 w-full flex-col">
                <div className="shrink-0 border-b border-white/10 px-4 pt-3 pb-3 pr-16 md:px-6 md:pt-6 md:pb-4">
                  <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl md:text-2xl">
                    {t.projects.title}
                  </h2>
                </div>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <Suspense fallback={modalFallback}>
                    <Projects
                      items={t.projects.items}
                      playClickSound={playClickSound}
                      playHoverSound={playHoverSound}
                    />
                  </Suspense>
                </div>
              </div>
            )}

            {activeSection === 'about' && (
              <Suspense fallback={modalFallback}>
                <AboutChatPanel
                  language={language}
                  copy={t.about}
                  pillars={t.home.pillars}
                  libraryLabel={t.library.title}
                  githubData={githubData}
                  pendingPrompt={pendingAiPrompt}
                  onConsumePendingPrompt={() => setPendingAiPrompt(null)}
                  onOpenLibrary={() => setActiveSection('library')}
                  onOpenCertificates={() => library.onSelectBook(CERTIFICATES_BOOK_ID)}
                />
              </Suspense>
            )}

            {activeSection === 'library' && (
              <div className="flex min-h-0 flex-1 w-full flex-col">
                <Suspense fallback={modalFallback}>
                  <LibraryModal
                    title={t.library.title}
                    subtitle={t.library.subtitle}
                    items={t.library.items}
                    filterLabels={{
                      all: t.library.filterAll,
                      arch: t.library.filterArch,
                      threeD: t.library.filter3D,
                      ai: t.library.filterAI,
                      ui: t.library.filterUI,
                    }}
                    readLinkLabel={t.library.readLink}
                    statusLabel={t.library.statusReading}
                    onAskAI={handleAskAIFromLibrary}
                    onOpenBook={library.onSelectBook}
                    onExplore3D={!liteMode ? () => library.onSetBrowse3D(true) : undefined}
                  />
                </Suspense>
              </div>
            )}

            {activeSection === 'contact' && (
              <Suspense fallback={modalFallback}>
                <ContactPanel
                  copy={t.contact}
                  statsLabels={t.stats}
                  githubData={githubData}
                  githubError={githubError}
                />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Overlay;
