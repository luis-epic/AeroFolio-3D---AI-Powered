import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Repeat,
  Video,
  X,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import type { CameraTourStop } from '../../utils/cameraTourStore';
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
  const safeIndex = stops.length > 0 ? ((currentIndex % stops.length) + stops.length) % stops.length : 0;
  const activeStop = stops[safeIndex];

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
      className="fixed bottom-5 left-1/2 z-40 flex max-w-[94vw] -translate-x-1/2 items-center gap-2 rounded-xl border border-white/15 bg-[#070b14]/94 px-3 py-2 text-white shadow-[0_12px_36px_rgba(0,0,0,0.75)] pointer-events-auto"
    >
      <div className="flex min-w-0 items-center gap-2.5 border-r border-white/12 pl-1 pr-3">
        <Video className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        <div className="min-w-0">
          <div className="max-w-[140px] truncate font-display text-xs font-semibold text-white sm:max-w-[200px]">
            {activeStop.name}
          </div>
          <div className="font-mono text-[11px] tabular-nums text-slate-400">
            {safeIndex + 1} / {stops.length}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onPrev();
          }}
          onMouseEnter={playHoverSound}
          aria-label={labels.prev}
          title={labels.prev}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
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
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-cyan-400 px-3.5 text-xs font-semibold text-slate-950 whitespace-nowrap transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {playing ? (
            <Pause aria-hidden="true" className="h-3.5 w-3.5" />
          ) : (
            <Play aria-hidden="true" className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{playing ? labels.pause : labels.play}</span>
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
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
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            loop
              ? 'border-emerald-400/45 bg-emerald-500/18 text-emerald-300'
              : 'border-white/12 bg-white/[0.04] text-slate-400 hover:text-white'
          }`}
        >
          <Repeat aria-hidden="true" className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            onExit();
          }}
          onMouseEnter={playHoverSound}
          aria-label={labels.exit}
          title={labels.exit}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-300 transition-colors hover:border-rose-400/45 hover:bg-rose-500/20 hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CameraTourBar;
