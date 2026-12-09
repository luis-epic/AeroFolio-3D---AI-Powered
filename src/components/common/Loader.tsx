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
    bundle: 'Loading 3D studio...',
    models: 'Loading 3D environment...',
    textures: 'Preparing materials...',
    video: 'Loading video...',
    ready: 'Ready',
  },
  es: {
    bundle: 'Cargando estudio 3D...',
    models: 'Cargando entorno 3D...',
    textures: 'Preparando materiales...',
    video: 'Cargando video...',
    ready: 'Listo',
  },
  zh: {
    bundle: '正在加载 3D 工作室...',
    models: '正在加载 3D 空间...',
    textures: '正在准备材质...',
    video: '正在加载视频...',
    ready: '就绪',
  },
} as const;

/**
 * Non-blocking loading indicator: allows the Hero typography and Navigation to
 * paint immediately at t=0 while WebGL models stream in parallel underneath.
 */
const Loader: React.FC<GlobalLoaderProps> = ({ ready, progress, stage }) => {
  const { language } = useLanguage();
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!ready) {
      setUnmounted(false);
      return;
    }
    const timer = window.setTimeout(() => setUnmounted(true), 450);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (unmounted) return null;

  const copy = STAGE_COPY[language] ?? STAGE_COPY.en;
  const clamped = Math.min(100, Math.max(4, Math.round(ready ? 100 : progress)));
  const stageLabel = copy[ready ? 'ready' : stage];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={stageLabel}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-opacity duration-400 ease-out ${
        ready ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Sleek top progress rail */}
      <div className="h-[2px] w-full bg-slate-900/80">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-[width] duration-300 ease-out shadow-[0_0_10px_rgba(34,211,238,0.8)]"
          style={{ width: `${clamped}%` }}
        />
      </div>

      {/* Unobtrusive status bar tucked cleanly above the mobile tab bar and at bottom-right on desktop */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-4 flex items-center gap-2.5 rounded-lg border border-cyan-400/25 bg-[#060b16]/90 px-3 py-1.5 font-mono text-[11px] text-cyan-200 shadow-lg md:bottom-5 md:right-6">
        <span className="max-w-[180px] truncate sm:max-w-[200px]">{stageLabel}</span>
        <span className="font-bold tabular-nums text-cyan-400">{clamped}%</span>
      </div>
    </div>
  );
};

export default Loader;