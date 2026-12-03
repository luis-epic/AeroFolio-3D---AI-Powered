import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, Volume1, Volume2, VolumeX } from 'lucide-react';
import { HERO_MEDIA, HERO_SPLIT_QUERY } from '../../constants';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';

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
  onToggleSound,
  volume,
  onChangeVolume,
  liteMode = false,
}) => {
  const isSplit = useMediaQuery(HERO_SPLIT_QUERY);
  const [hovered, setHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);

  const effectiveVolume = soundOn ? volume : 0;
  const volumePct = Math.round(volume * 100);
  const displayPct = soundOn ? volumePct : 0;
  const isVolumeOpen = !hidden && (hovered || pinnedOpen);

  useEffect(() => {
    if (hidden) {
      setHovered(false);
      setPinnedOpen(false);
    }
  }, [hidden]);

  useEffect(() => {
    if (!pinnedOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (controlRef.current && !controlRef.current.contains(e.target as Node)) {
        setPinnedOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [pinnedOpen]);

  const SoundIcon = heroEnded
    ? RotateCcw
    : !soundOn || volume <= 0
      ? VolumeX
      : volume < 0.45
        ? Volume1
        : Volume2;
  const soundLabel = heroEnded ? copy.cta.replay : soundOn && volume > 0 ? copy.cta.mute : copy.cta.sound;
  const useSplitStage = liteMode && isSplit;

  const content = (
    <div className={useSplitStage ? 'max-w-xl' : 'max-w-md'}>
      <h1 className="font-display text-4xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(2,5,13,0.85)] text-balance md:text-6xl">
        Luis Martinez
      </h1>
      <p className="mt-2.5 font-sans text-base font-medium tracking-wide text-cyan-300 md:text-lg">
        {copy.role}
      </p>

      <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-slate-200/95 text-pretty md:text-[15px]">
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

      {HERO_MEDIA.hasAudio && (
        <div className="mt-6 flex items-center">
          <div
            ref={controlRef}
            role="group"
            aria-label={copy.cta.volume}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="pointer-events-auto relative inline-block"
          >
            <div className="inline-flex h-10 items-center rounded-lg border border-white/15 bg-[#070b14]/90 transition-colors duration-150 hover:border-cyan-400/45">
              <button
                type="button"
                onClick={onToggleSound}
                onMouseEnter={playHoverSound}
                aria-pressed={heroEnded ? undefined : soundOn}
                data-sound-toggle
                className="inline-flex h-full items-center gap-2 rounded-l-lg pl-4 pr-3.5 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
              >
                <SoundIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-300" />
                <span>{soundLabel}</span>
              </button>

              <span aria-hidden="true" className="h-4 w-px bg-white/15" />

              <button
                type="button"
                data-volume-control
                onClick={() => {
                  playClickSound();
                  setPinnedOpen((prev) => !prev);
                }}
                onMouseEnter={playHoverSound}
                aria-expanded={isVolumeOpen}
                aria-label={copy.cta.volume}
                title={copy.cta.volume}
                className="inline-flex h-full items-center gap-1 rounded-r-lg pl-2.5 pr-3 font-mono text-xs tabular-nums text-cyan-300 whitespace-nowrap transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
              >
                <span>{displayPct}%</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${isVolumeOpen ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {/* Volume slider popover (solid surface, zero backdrop-blur stall) */}
            <div
              data-volume-control
              className={`absolute left-0 top-full z-30 origin-top pt-2 transition-all duration-150 ${
                isVolumeOpen
                  ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                  : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
              }`}
            >
              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-[#070b14]/96 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.75)]">
                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundOn && volume > 0 ? copy.cta.mute : copy.cta.sound}
                  className="rounded p-1 text-cyan-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
                >
                  {!soundOn || volume <= 0 ? (
                    <VolumeX aria-hidden="true" className="h-4 w-4" />
                  ) : volume < 0.45 ? (
                    <Volume1 aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Volume2 aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
                <label htmlFor="hero-volume-slider" className="sr-only">
                  {copy.cta.volume}
                </label>
                <input
                  id="hero-volume-slider"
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
                  className="h-1.5 w-32 cursor-pointer appearance-none rounded-full bg-white/15 accent-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
                />
                <span className="w-9 text-right font-mono text-xs tabular-nums text-cyan-300">
                  {Math.round(effectiveVolume * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (useSplitStage) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 z-10 transition-all duration-500 ease-out ${
          hidden ? 'invisible -translate-y-4 opacity-0' : 'visible translate-y-0 opacity-100'
        }`}
      >
        <div className="mx-auto grid h-full w-full max-w-[1060px] grid-cols-[1.15fr_0.85fr] items-center gap-8 px-8 pt-16 pb-28 lg:gap-12 lg:px-12">
          {content}
          <div aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none absolute left-5 right-5 top-20 z-10 transition-all duration-500 ease-out md:left-10 md:right-auto md:top-8 ${
        hidden ? 'invisible -translate-y-4 opacity-0' : 'visible translate-y-0 opacity-100'
      }`}
    >
      {content}
    </div>
  );
};

export default Hero;
