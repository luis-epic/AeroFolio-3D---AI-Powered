import React from 'react';
import type { Language } from '../../types';

interface HeroSubtitlesProps {
  text: string | null;
  language: Language;
  visible: boolean;
}

const LANG_BADGE: Record<Language, string> = {
  en: 'EN',
  es: 'ES',
  zh: '中文',
};

/**
 * Cinema-grade synchronized caption bar for the 3D hologram & Quick View presentation video.
 * Zero backdrop-blur to preserve 60 FPS WebGL compositing.
 */
export const HeroSubtitles: React.FC<HeroSubtitlesProps> = ({ text, language, visible }) => {
  const show = visible && Boolean(text);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-30 flex justify-center px-4 transition-all duration-300 ease-out md:bottom-[5.4rem] ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
      }`}
    >
      <div className="inline-flex max-w-[min(92vw,36rem)] items-center gap-2.5 rounded-xl border border-cyan-400/20 bg-[#060a14]/92 px-3.5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.72)] sm:px-4 sm:py-2.5">
        <span className="shrink-0 rounded border border-cyan-400/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
          {LANG_BADGE[language]}
        </span>
        <p className="font-sans text-[13px] leading-snug font-medium tracking-wide text-slate-100 sm:text-sm">
          {text ?? ''}
        </p>
      </div>
    </div>
  );
};

export default HeroSubtitles;
