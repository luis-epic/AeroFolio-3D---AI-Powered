import React, { Suspense, lazy, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Section } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { playClickSound, playHoverSound } from '../utils/soundEngine';
import {
  fetchGitHubProfile,
  type GitHubFailureReason,
  type GitHubProfile,
} from '../services/githubService';
import { DEFAULT_TOUR_STOPS } from '../utils/cameraTourStore';
import Hero from './overlay/Hero';
import TopControls from './overlay/TopControls';
import Navigation from './overlay/Navigation';
import CameraTourBar from './overlay/CameraTourBar';

const Projects = lazy(() => import('./Projects').then((m) => ({ default: m.Projects })));
const LibraryModal = lazy(() =>
  import('./overlay/LibraryModal').then((m) => ({ default: m.LibraryModal }))
);
const AboutChatPanel = lazy(() => import('./overlay/AboutChatPanel'));
const ContactPanel = lazy(() => import('./overlay/ContactPanel'));

interface OverlayProps {
  activeSection: Section;
  onClose: () => void;
  setActiveSection: (section: Section) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  volume: number;
  onChangeVolume: (nextVolume: number) => void;
  heroEnded: boolean;
  liteMode: boolean;
  onToggleLiteMode: () => void;
  tourActive: boolean;
  tourPlaying: boolean;
  tourLoop: boolean;
  tourStopIndex: number;
  onToggleTourActive: () => void;
  onToggleTourPlay: () => void;
  onToggleTourLoop: () => void;
  onSelectTourStop: (idx: number) => void;
  onExitTour: () => void;
}

const Overlay: React.FC<OverlayProps> = ({
  activeSection,
  onClose,
  setActiveSection,
  soundOn,
  onToggleSound,
  volume,
  onChangeVolume,
  heroEnded,
  liteMode,
  onToggleLiteMode,
  tourActive,
  tourPlaying,
  tourLoop,
  tourStopIndex,
  onToggleTourActive,
  onToggleTourPlay,
  onToggleTourLoop,
  onSelectTourStop,
  onExitTour,
}) => {
  const [visible, setVisible] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const { t, language, setLanguage } = useLanguage();

  const [githubData, setGithubData] = useState<GitHubProfile | null>(null);
  const [githubError, setGithubError] = useState<GitHubFailureReason | null>(null);

  // Close active modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeSection !== 'home') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection, onClose]);

  // Defer GitHub fetch until profile-aware sections open
  useEffect(() => {
    if (githubData || githubError) return;
    if (activeSection !== 'about' && activeSection !== 'contact') return;
    let cancelled = false;
    fetchGitHubProfile('luis-epic').then((result) => {
      if (cancelled) return;
      if (result.status === 'success') {
        setGithubData(result.profile);
        setGithubError(null);
      } else {
        setGithubError(result.reason);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeSection, githubData, githubError]);

  useEffect(() => {
    if (activeSection !== 'home') {
      const timer = window.setTimeout(() => setVisible(true), 220);
      return () => window.clearTimeout(timer);
    }
    setVisible(false);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [activeSection]);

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
    setPendingAiPrompt(notebookPrompt);
    setActiveSection('about');
  };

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
        hidden={activeSection !== 'home' || tourActive}
        copy={t.home}
        soundOn={soundOn}
        heroEnded={heroEnded}
        onToggleSound={onToggleSound}
        volume={volume}
        onChangeVolume={onChangeVolume}
        liteMode={liteMode}
      />

      <TopControls
        language={language}
        onToggleLanguage={toggleLanguage}
        liteMode={liteMode}
        onToggleLiteMode={onToggleLiteMode}
        tourActive={tourActive}
        onToggleTourActive={onToggleTourActive}
        viewLabels={t.home.cta}
      />

      {tourActive && !liteMode && (
        <CameraTourBar
          stops={DEFAULT_TOUR_STOPS}
          currentIndex={tourStopIndex}
          playing={tourPlaying}
          loop={tourLoop}
          onTogglePlay={onToggleTourPlay}
          onPrev={() =>
            onSelectTourStop(
              (tourStopIndex - 1 + DEFAULT_TOUR_STOPS.length) % Math.max(1, DEFAULT_TOUR_STOPS.length)
            )
          }
          onNext={() =>
            onSelectTourStop((tourStopIndex + 1) % Math.max(1, DEFAULT_TOUR_STOPS.length))
          }
          onToggleLoop={onToggleTourLoop}
          onExit={onExitTour}
        />
      )}

      <Navigation
        activeSection={activeSection}
        onNavigate={handleNav}
        labels={t.labels}
        nextLabel={t.home.cta.next}
        hidden={tourActive && !liteMode}
      />

      {/* Focused Section Modal Stage */}
      <div
        className={`absolute inset-0 z-20 flex items-center justify-center pt-16 pb-24 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          visible
            ? 'pointer-events-auto scale-100 opacity-100'
            : 'pointer-events-none scale-[0.98] opacity-0'
        }`}
      >
        <div className="relative flex h-full max-h-[720px] w-full max-w-5xl flex-col px-4 md:px-10">
          <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#070b14]/96 shadow-[0_16px_48px_rgba(0,0,0,0.72)] md:flex-row">
            <button
              type="button"
              onClick={() => {
                onClose();
                playClickSound();
              }}
              onMouseEnter={playHoverSound}
              aria-label="Close panel"
              className="absolute top-4 right-4 z-50 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors duration-150 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>

            {activeSection === 'projects' && (
              <div className="animate-panel-enter flex h-full w-full flex-col">
                <div className="border-b border-white/10 px-6 pt-6 pb-4 pr-16">
                  <h2 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl">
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
                />
              </Suspense>
            )}

            {activeSection === 'library' && (
              <div className="flex h-full w-full flex-col">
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
