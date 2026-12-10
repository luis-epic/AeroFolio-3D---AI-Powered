import React, { useEffect, useState } from 'react';
import { Captions, RotateCcw, Volume1, Volume2, VolumeX } from 'lucide-react';
import { HERO_MEDIA, HERO_SPLIT_QUERY } from '../../config/constants';
import { useLanguage } from '../../contexts/LanguageContext';
import { useHeroMediaSync } from '../../hooks/useHeroMediaSync';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';
import HeroSubtitles from './HeroSubtitles';

export interface HeroCopy {
  role: string;
  description: string;
  pillars?: string[];
  cta: {
    sound: string;
    mute: string;
    replay: string;
    volume: string;
  };
}

interface HeroProps {
  hidden: boolean;
  copy: HeroCopy;
  soundOn: boolean;
  heroEnded: boolean;
  heroPlaying?: boolean;
  onToggleSound: () => void;
  volume: number;
  onChangeVolume: (nextVolume: number) => void;
  liteMode?: boolean;
}

const Hero: React.FC<HeroProps> = ({
  hidden,
  copy,
  soundOn,
  heroEnded,
  heroPlaying = false,
  onToggleSound,
  volume,
  onChangeVolume,
  liteMode = false,
}) => {
  const { language } = useLanguage();
  const isSplit = useMediaQuery(HERO_SPLIT_QUERY);
  const [hovered, setHovered] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);

  const { activeSubtitle } = useHeroMediaSync({
    language,
    soundOn,
    volume,
    hidden,
  });

  const captionsLabel =
    language === 'es'
      ? captionsEnabled
        ? 'Ocultar subtítulos'
        : 'Mostrar subtítulos'
      : language === 'zh'
        ? captionsEnabled
          ? '隐藏字幕'
          : '显示字幕'
        : captionsEnabled
          ? 'Hide subtitles'
          : 'Show subtitles';

  const effectiveVolume = soundOn ? volume : 0;
  const volumePct = Math.round(volume * 100);
  const displayPct = soundOn ? volumePct : 0;
  const textHidden = hidden || (liteMode && heroPlaying);

  useEffect(() => {
    if (hidden) {
      setHovered(false);
    }
  }, [hidden]);

  const SoundIcon = heroEnded
    ? RotateCcw
    : !soundOn || volume <= 0
      ? VolumeX
      : volume < 0.45
        ? Volume1
        : Volume2;
  const soundLabel = heroEnded ? copy.cta.replay : soundOn && volume > 0 ? copy.cta.mute : copy.cta.sound;
  const useSplitStage = liteMode && isSplit;

  const iconToneClass = heroEnded
    ? 'text-sky-300/95 hover:border-sky-400/35 hover:bg-sky-400/15 hover:text-sky-200'
    : soundOn && volume > 0
      ? 'text-cyan-300/95 hover:border-cyan-400/35 hover:bg-cyan-400/15 hover:text-cyan-200'
      : 'text-slate-400 hover:border-white/20 hover:bg-white/10 hover:text-slate-200';

  const cornerPosClass = useSplitStage
    ? 'bottom-4 left-4'
    : liteMode
      ? 'top-[calc(env(safe-area-inset-top,0px)+0.85rem)] left-3.5 md:top-5 md:left-5'
      : 'top-[calc(env(safe-area-inset-top,0px)+0.85rem)] left-3.5 md:top-auto md:bottom-4 md:left-4';

  const sliderPosClass = useSplitStage
    ? `bottom-full origin-bottom-left pb-2 ${
        hovered
          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
          : 'pointer-events-none translate-y-1 scale-95 opacity-0'
      }`
    : liteMode
      ? `top-full origin-top-left pt-2 ${
          hovered
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
        }`
      : `top-full origin-top-left pt-2 md:top-auto md:bottom-full md:origin-bottom-left md:pt-0 md:pb-2 ${
          hovered
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1 scale-95 opacity-0 md:translate-y-1'
        }`;

  const content = (
    <div className={useSplitStage ? 'max-w-xl' : 'max-w-[330px] sm:max-w-md'}>
      <h1 className="font-display text-[2rem] leading-[1.08] font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(2,5,13,0.9)] text-balance sm:text-4xl md:text-6xl md:leading-[1.05]">
        Luis Martinez
      </h1>
      <p className="mt-1.5 font-sans text-sm font-medium tracking-wide text-cyan-300 sm:text-base md:mt-2.5 md:text-lg">
        {copy.role}
      </p>

      <p className="mt-2.5 max-w-md font-sans text-[13px] leading-relaxed text-slate-200/95 text-pretty sm:text-sm md:mt-4 md:text-[15px]">
        {copy.description}
      </p>

      {useSplitStage && copy.pillars && copy.pillars.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
          {copy.pillars.map((pillar, idx) => (
            <React.Fragment key={pillar}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
              )}
              <span>{pillar}</span>
            </React.Fragment>
          ))}
        </p>
      )}
    </div>
  );

  // Unified minimalist corner audio icon for both 3D mode and Quick View (volume persists in localStorage)
  const cornerAudioControl =
    HERO_MEDIA.hasAudio && !hidden ? (
      <div
        role="group"
        aria-label={copy.cta.volume}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setHovered(false);
        }}
        className={`pointer-events-auto fixed z-40 flex items-center gap-1.5 ${cornerPosClass}`}
      >
        <button
          type="button"
          onClick={onToggleSound}
          onMouseEnter={playHoverSound}
          aria-pressed={heroEnded ? undefined : soundOn}
          aria-label={soundLabel}
          title={`${soundLabel} (${displayPct}%)`}
          data-sound-toggle
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#060a14]/72 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 ${iconToneClass}`}
        >
          <SoundIcon aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setCaptionsEnabled((prev) => !prev);
          }}
          onMouseEnter={playHoverSound}
          aria-pressed={captionsEnabled}
          aria-label={captionsLabel}
          title={captionsLabel}
          data-sound-toggle
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#060a14]/72 shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 ${
            captionsEnabled
              ? 'text-cyan-300/95 hover:border-cyan-400/35 hover:bg-cyan-400/15 hover:text-cyan-200'
              : 'text-slate-400 hover:border-white/20 hover:bg-white/10 hover:text-slate-200'
          }`}
        >
          <Captions aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
        </button>

        {/* Discreet hover-only volume adjuster so saved volume can be refined without clutter */}
        <div
          data-volume-control
          className={`absolute left-0 z-40 transition-all duration-150 ${sliderPosClass}`}
        >
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#060a14]/92 px-3 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            <label htmlFor="hero-corner-volume-slider" className="sr-only">
              {copy.cta.volume}
            </label>
            <input
              id="hero-corner-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={displayPct}
              aria-label={copy.cta.volume}
              aria-valuetext={`${displayPct}%`}
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                onChangeVolume(next);
              }}
              className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
            />
            <span className="w-7 text-right font-mono text-[10px] tabular-nums text-cyan-300">
              {Math.round(effectiveVolume * 100)}%
            </span>
          </div>
        </div>
      </div>
    ) : null;

  if (useSplitStage) {
    return (
      <>
        <div
          className={`pointer-events-none absolute inset-0 z-10 transition-all duration-500 ease-out ${
            textHidden ? 'invisible -translate-y-4 opacity-0' : 'visible translate-y-0 opacity-100'
          }`}
        >
          <div className="mx-auto grid h-full w-full max-w-[1060px] grid-cols-[1.15fr_0.85fr] items-center gap-8 px-8 pt-16 pb-28 lg:gap-12 lg:px-12">
            {content}
            <div aria-hidden="true" />
          </div>
        </div>
        <HeroSubtitles
          text={activeSubtitle}
          language={language}
          visible={captionsEnabled && !hidden}
        />
        {cornerAudioControl}
      </>
    );
  }

  return (
    <>
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom,0px))] z-10 bg-gradient-to-t from-[#02050d]/92 via-[#02050d]/62 to-transparent px-4 pt-16 pb-4 transition-all duration-500 ease-out sm:px-6 ${
          liteMode
            ? 'md:bottom-24 md:px-10 md:pb-6'
            : 'md:inset-x-auto md:bottom-auto md:left-10 md:top-8 md:bg-none md:p-0'
        } ${
          textHidden
            ? 'invisible translate-y-3 opacity-0 md:-translate-y-4'
            : 'visible translate-y-0 opacity-100'
        }`}
      >
        {content}
      </div>
      <HeroSubtitles
        text={activeSubtitle}
        language={language}
        visible={captionsEnabled && !hidden}
      />
      {cornerAudioControl}
    </>
  );
};

export default Hero;
