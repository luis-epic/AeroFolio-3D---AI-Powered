import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat,
  X,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Language } from '../../types';
import {
  subscribeTourSubLabel,
  type CameraTourStop,
} from '../../utils/cameraTourStore';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';

interface CameraTourBarProps {
  stops: CameraTourStop[];
  currentIndex: number;
  playing: boolean;
  loop: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleLoop: () => void;
  onExit: () => void;
}

const ICON_BTN =
  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80';

export const CameraTourBar: React.FC<CameraTourBarProps> = ({
  stops,
  currentIndex,
  playing,
  loop,
  onTogglePlay,
  onPrev,
  onNext,
  onToggleLoop,
  onExit,
}) => {
  const { language } = useLanguage();
  const [subLabel, setSubLabel] = useState<Record<Language, string> | null>(null);

  useEffect(() => subscribeTourSubLabel(setSubLabel), []);

  const safeIndex = stops.length > 0 ? ((currentIndex % stops.length) + stops.length) % stops.length : 0;
  const activeStop = stops[safeIndex];
  const localizedSub = subLabel ? subLabel[language] || subLabel.en : null;

  const labels = {
    tour: language === 'es' ? 'Tour 3D' : language === 'zh' ? '3D 导览' : '3D Tour',
    play: language === 'es' ? 'Reproducir' : language === 'zh' ? '播放' : 'Play',
    pause: language === 'es' ? 'Pausar' : language === 'zh' ? '暂停' : 'Pause',
    prev: language === 'es' ? 'Anterior' : language === 'zh' ? '上一镜' : 'Previous',
    next: language === 'es' ? 'Siguiente' : language === 'zh' ? '下一镜' : 'Next',
    loop: language === 'es' ? 'Repetir ciclo' : language === 'zh' ? '循环' : 'Loop tour',
    exit: language === 'es' ? 'Salir del tour' : language === 'zh' ? '退出导览' : 'Exit tour',
  };

  if (!activeStop) return null;

  return (
    <div
      role="region"
      aria-label={labels.tour}
      className="pointer-events-auto fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] left-1/2 z-40 inline-flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#060a14]/78 px-2 py-1.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.58)] sm:bottom-5"
    >
      <div className="flex min-w-0 items-center gap-2 pl-2 pr-1.5">
        <span className="max-w-[110px] truncate font-display text-[11px] font-medium text-slate-200/95 sm:max-w-[170px]">
          {activeStop.name}
        </span>
        {localizedSub && (
          <span className="hidden shrink-0 font-mono text-[10px] text-[#e5b96f]/90 md:inline">
            {localizedSub}
          </span>
        )}
        <span className="shrink-0 font-mono text-[10px] tabular-nums text-cyan-300/80">
          {safeIndex + 1}/{stops.length}
        </span>
      </div>

      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px shrink-0 bg-white/10" />

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onPrev();
        }}
        onMouseEnter={playHoverSound}
        aria-label={labels.prev}
        title={labels.prev}
        className={`${ICON_BTN} text-slate-300/90 hover:bg-white/10 hover:text-white`}
      >
        <ChevronLeft aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onTogglePlay();
        }}
        onMouseEnter={playHoverSound}
        aria-label={playing ? labels.pause : labels.play}
        title={playing ? labels.pause : labels.play}
        className={`${ICON_BTN} bg-gradient-to-tr from-cyan-400 to-sky-300 text-slate-950 shadow-[0_0_14px_rgba(34,211,238,0.4)] hover:brightness-110`}
      >
        {playing ? (
          <Pause aria-hidden="true" strokeWidth={2} className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play aria-hidden="true" strokeWidth={2} className="h-3.5 w-3.5 translate-x-[0.5px] fill-current" />
        )}
      </button>

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onNext();
        }}
        onMouseEnter={playHoverSound}
        aria-label={labels.next}
        title={labels.next}
        className={`${ICON_BTN} text-slate-300/90 hover:bg-white/10 hover:text-white`}
      >
        <ChevronRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onToggleLoop();
        }}
        onMouseEnter={playHoverSound}
        aria-pressed={loop}
        aria-label={labels.loop}
        title={labels.loop}
        className={`${ICON_BTN} ${
          loop
            ? 'bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25'
            : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
        }`}
      >
        <Repeat aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
      </button>

      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px shrink-0 bg-white/10" />

      <button
        type="button"
        onClick={() => {
          playClickSound();
          onExit();
        }}
        onMouseEnter={playHoverSound}
        aria-label={labels.exit}
        title={labels.exit}
        className={`${ICON_BTN} text-slate-400 hover:bg-rose-500/15 hover:text-rose-300`}
      >
        <X aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default CameraTourBar;
