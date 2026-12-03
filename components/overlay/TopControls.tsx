import React from 'react';
import { Box, Video, Zap } from 'lucide-react';
import { Language } from '../../translations';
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
}

const CONTROL_BTN_CLASS =
  'inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#070b14]/90 px-3.5 text-xs font-medium tracking-wide text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/30 hover:bg-[#0e1526] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 pointer-events-auto';

const TopControls: React.FC<TopControlsProps> = ({
  language,
  onToggleLanguage,
  liteMode,
  onToggleLiteMode,
  tourActive,
  onToggleTourActive,
  viewLabels,
}) => {
  const languageLabel = language === 'en' ? 'EN' : language === 'es' ? 'ES' : '中文';
  const languageFull = language === 'en' ? 'English' : language === 'es' ? 'Español' : '中文';
  const tourLabel = language === 'es' ? 'Tour 3D' : language === 'zh' ? '3D 导览' : '3D Tour';
  const tourAria =
    language === 'es' ? 'Tour de cámara 3D' : language === 'zh' ? '3D 镜头导览' : '3D Camera Tour';
  const viewLabel = liteMode ? viewLabels.fullView : viewLabels.quickView;
  const ViewIcon = liteMode ? Box : Zap;

  return (
    <div className="absolute top-5 right-5 md:top-6 md:right-8 z-50 flex items-center gap-2">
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
          className={`${CONTROL_BTN_CLASS} ${
            tourActive
              ? '!border-cyan-300 !bg-cyan-400 !text-slate-950 font-semibold'
              : ''
          }`}
        >
          <Video
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 ${tourActive ? 'text-slate-950' : 'text-cyan-300'}`}
          />
          <span className="hidden sm:inline">{tourLabel}</span>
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
        className={`${CONTROL_BTN_CLASS} w-10 px-0`}
      >
        <ViewIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-200" />
      </button>

      <button
        type="button"
        onClick={() => {
          onToggleLanguage();
          playClickSound();
        }}
        onMouseEnter={playHoverSound}
        aria-label={`Change language. Current language: ${languageFull}`}
        title={languageFull}
        className={`${CONTROL_BTN_CLASS} font-mono text-xs font-semibold`}
      >
        {languageLabel}
      </button>
    </div>
  );
};

export default TopControls;
