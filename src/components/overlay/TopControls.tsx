import React from 'react';
import { Box, Globe, Video, Zap } from 'lucide-react';
import type { Language } from '../../types';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';

interface TopControlsProps {
  language: Language;
  onToggleLanguage: () => void;
  liteMode: boolean;
  onToggleLiteMode: () => void;
  tourActive: boolean;
  onToggleTourActive: () => void;
  viewLabels: {
    quickView: string;
    fullView: string;
  };
  hideOnMobile?: boolean;
}

const ICON_BTN_BASE =
  'inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 pointer-events-auto';

const TopControls: React.FC<TopControlsProps> = ({
  language,
  onToggleLanguage,
  liteMode,
  onToggleLiteMode,
  tourActive,
  onToggleTourActive,
  viewLabels,
  hideOnMobile = false,
}) => {
  const languageCode = language === 'en' ? 'EN' : language === 'es' ? 'ES' : '中';
  const languageFull = language === 'en' ? 'English' : language === 'es' ? 'Español' : '中文';
  const tourAria =
    language === 'es' ? 'Tour de cámara 3D' : language === 'zh' ? '3D 镜头导览' : '3D Camera Tour';
  const viewLabel = liteMode ? viewLabels.fullView : viewLabels.quickView;
  const ViewIcon = liteMode ? Box : Zap;

  return (
    <div
      className={`pointer-events-auto absolute top-[calc(env(safe-area-inset-top,0px)+0.75rem)] right-3 z-50 items-center gap-1 rounded-full border border-white/10 bg-[#060a14]/72 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:right-5 md:top-5 md:right-6 ${
        hideOnMobile ? 'hidden md:inline-flex' : 'inline-flex'
      }`}
    >
      {!liteMode && (
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onToggleTourActive();
          }}
          onMouseEnter={playHoverSound}
          aria-pressed={tourActive}
          aria-label={tourAria}
          title={tourAria}
          className={`${ICON_BTN_BASE} ${
            tourActive
              ? 'bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.45)]'
              : 'text-cyan-300/90 hover:bg-cyan-400/15 hover:text-cyan-200'
          }`}
        >
          <Video aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 shrink-0" />
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          onToggleLiteMode();
          playClickSound();
        }}
        onMouseEnter={playHoverSound}
        aria-label={viewLabel}
        title={viewLabel}
        className={`${ICON_BTN_BASE} ${
          liteMode
            ? 'text-sky-300/90 hover:bg-sky-400/15 hover:text-sky-200'
            : 'text-amber-300/90 hover:bg-amber-400/15 hover:text-amber-200'
        }`}
      >
        <ViewIcon aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 shrink-0" />
      </button>

      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-white/10" />

      <button
        type="button"
        onClick={() => {
          onToggleLanguage();
          playClickSound();
        }}
        onMouseEnter={playHoverSound}
        aria-label={`Change language. Current language: ${languageFull}`}
        title={languageFull}
        className="pointer-events-auto inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-2.5 text-violet-300/90 transition-all duration-150 hover:bg-violet-400/15 hover:text-violet-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
      >
        <Globe aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0" />
        <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-200">
          {languageCode}
        </span>
      </button>
    </div>
  );
};

export default TopControls;
