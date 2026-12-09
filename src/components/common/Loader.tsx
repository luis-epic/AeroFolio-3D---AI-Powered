import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export type LoadingStage = 'bundle' | 'models' | 'textures' | 'video' | 'ready';

export interface GlobalLoaderProps {
  ready: boolean;
  progress: number;
  stage: LoadingStage;
  liteMode: boolean;
}

const STAGE_COPY = {
  en: {
    bundle: 'Initializing studio...',
    models: 'Loading 3D environment...',
    textures: 'Preparing materials...',
    video: 'Loading media...',
    ready: 'Ready',
  },
  es: {
    bundle: 'Iniciando estudio...',
    models: 'Cargando entorno 3D...',
    textures: 'Preparando materiales...',
    video: 'Cargando medios...',
    ready: 'Listo',
  },
  zh: {
    bundle: '正在初始化工作室...',
    models: '正在加载 3D 空间...',
    textures: '正在准备材质...',
    video: '正在加载媒体...',
    ready: '就绪',
  },
} as const;

/**
 * Full-screen opaque obsidian loading curtain centered in the viewport.
 * Conceals the entire site until every model, texture, and media asset is ready,
 * then fades out smoothly in one unified reveal.
 */
const Loader: React.FC<GlobalLoaderProps> = ({ ready, progress, stage, liteMode }) => {
  const { language } = useLanguage();
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!ready) {
      setUnmounted(false);
      return;
    }
    const timer = window.setTimeout(() => setUnmounted(true), 550);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (unmounted) return null;

  const copy = STAGE_COPY[language] ?? STAGE_COPY.en;
  const clamped = Math.min(100, Math.max(4, Math.round(ready ? 100 : progress)));
  const stageLabel = ready
    ? copy.ready
    : liteMode && stage === 'bundle'
      ? copy.video
      : copy[stage];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!ready}
      aria-label={`${stageLabel} ${clamped}%`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#02050d] px-6 transition-opacity duration-500 ease-out ${
        ready ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
      }`}
    >
      {/* Subtle obsidian-cyan ambient aura behind the centered loader */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(56, 189, 248, 0.11) 0%, rgba(129, 140, 248, 0.05) 28%, rgba(2, 5, 13, 0) 60%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-xs flex-col items-center text-center sm:max-w-sm">
        {/* Centered Cyber-Renaissance geometric orbital ring */}
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="h-16 w-16 animate-spin motion-reduce:animate-none"
            style={{ animationDuration: '4.5s' }}
          >
            <circle
              cx="32"
              cy="32"
              r="29"
              fill="none"
              stroke="rgba(56, 189, 248, 0.16)"
              strokeWidth="1"
            />
            <path
              d="M 32 3 A 29 29 0 0 1 61 32"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M 32 61 A 29 29 0 0 1 3 32"
              fill="none"
              stroke="#e5b96f"
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0.8"
            />
          </svg>
          <span className="absolute font-display text-sm font-semibold tracking-[0.22em] text-slate-100">
            LM
          </span>
        </div>

        {/* Minimalist brand wordmark */}
        <p className="font-display text-sm font-semibold tracking-[0.28em] text-white uppercase sm:text-base">
          Luis Martínez
        </p>
        <p className="mt-1 font-mono text-[10px] tracking-[0.26em] text-slate-400 uppercase">
          Codex Studio
        </p>

        {/* Centered hairline progress track */}
        <div className="mt-7 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-[#e5b96f] transition-[width] duration-300 ease-out shadow-[0_0_12px_rgba(56,189,248,0.65)]"
            style={{ width: `${clamped}%` }}
          />
        </div>

        {/* Stage label + live percentage */}
        <div className="mt-3 flex w-full items-center justify-between font-mono text-[11px] tracking-wide">
          <span className="truncate text-slate-300">{stageLabel}</span>
          <span className="ml-3 shrink-0 font-semibold tabular-nums text-cyan-300">
            {clamped}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default Loader;