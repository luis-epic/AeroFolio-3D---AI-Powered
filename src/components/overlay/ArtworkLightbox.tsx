import React, { useEffect, useMemo } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, RotateCcw, X } from 'lucide-react';
import {
  CUSTOM_GALLERY_ARTWORKS,
  GALLERY_WALL_SLOTS,
  findSlotIdForArtwork,
  isDefaultGalleryLayout,
} from '../../data/galleryArtworks';
import { useLanguage } from '../../contexts/LanguageContext';
import type { Section } from '../../types';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';

interface ArtworkLightboxProps {
  artworkId: string;
  assignments: Record<string, string>;
  onSelectArtwork: (artworkId: string) => void;
  onMoveArtworkToSlot: (artworkId: string, targetSlotId: string) => void;
  onResetGalleryLayout: () => void;
  onClose: () => void;
  onNavigateSection: (section: Section) => void;
}

export const ArtworkLightbox: React.FC<ArtworkLightboxProps> = ({
  artworkId,
  assignments,
  onSelectArtwork,
  onMoveArtworkToSlot,
  onResetGalleryLayout,
  onClose,
  onNavigateSection,
}) => {
  const { language } = useLanguage();

  const currentIndex = useMemo(() => {
    const idx = CUSTOM_GALLERY_ARTWORKS.findIndex((a) => a.id === artworkId);
    return idx >= 0 ? idx : 0;
  }, [artworkId]);

  const artwork = CUSTOM_GALLERY_ARTWORKS[currentIndex];
  const currentSlotId = useMemo(
    () => findSlotIdForArtwork(assignments, artwork.id),
    [assignments, artwork.id]
  );
  const artworkById = useMemo(
    () => new Map(CUSTOM_GALLERY_ARTWORKS.map((a) => [a.id, a])),
    []
  );
  const isCustomLayout = useMemo(() => !isDefaultGalleryLayout(assignments), [assignments]);

  const handlePrev = () => {
    const prevIdx =
      (currentIndex - 1 + CUSTOM_GALLERY_ARTWORKS.length) % CUSTOM_GALLERY_ARTWORKS.length;
    playClickSound();
    onSelectArtwork(CUSTOM_GALLERY_ARTWORKS[prevIdx].id);
  };

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % CUSTOM_GALLERY_ARTWORKS.length;
    playClickSound();
    onSelectArtwork(CUSTOM_GALLERY_ARTWORKS[nextIdx].id);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        playClickSound();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        const prevIdx =
          (currentIndex - 1 + CUSTOM_GALLERY_ARTWORKS.length) % CUSTOM_GALLERY_ARTWORKS.length;
        playClickSound();
        onSelectArtwork(CUSTOM_GALLERY_ARTWORKS[prevIdx].id);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (currentIndex + 1) % CUSTOM_GALLERY_ARTWORKS.length;
        playClickSound();
        onSelectArtwork(CUSTOM_GALLERY_ARTWORKS[nextIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [currentIndex, onClose, onSelectArtwork]);

  const copy = useMemo(() => {
    const sectionLabels: Record<Section, Record<'en' | 'es' | 'zh', string>> = {
      home: { en: 'Studio', es: 'Estudio', zh: '主页' },
      about: { en: 'Open AI Assistant', es: 'Abrir Asistente IA', zh: '打开 AI 助手' },
      projects: { en: 'Explore Projects', es: 'Explorar Proyectos', zh: '浏览项目作品' },
      library: { en: 'Open Library', es: 'Abrir Biblioteca', zh: '进入数字档案' },
      contact: { en: 'Contact', es: 'Contacto', zh: '联系合作' },
    };

    if (language === 'es') {
      return {
        plate: 'Obra',
        mediumLabel: 'Técnica',
        locationLabel: 'Ubicación en la biblioteca',
        resetLayout: 'Restaurar distribución',
        prev: 'Anterior',
        next: 'Siguiente',
        close: 'Cerrar obra',
        cta: sectionLabels[artwork.linkedSection].es,
      };
    }
    if (language === 'zh') {
      return {
        plate: '馆藏作品',
        mediumLabel: '媒介',
        locationLabel: '图书馆展墙位置',
        resetLayout: '恢复默认分布',
        prev: '上一幅',
        next: '下一幅',
        close: '关闭画作',
        cta: sectionLabels[artwork.linkedSection].zh,
      };
    }
    return {
      plate: 'Plate',
      mediumLabel: 'Medium',
      locationLabel: 'Library Wall Location',
      resetLayout: 'Reset layout',
      prev: 'Previous',
      next: 'Next',
      close: 'Close artwork',
      cta: sectionLabels[artwork.linkedSection].en,
    };
  }, [artwork.linkedSection, language]);

  const title = artwork.title[language] || artwork.title.en;
  const discipline = artwork.discipline[language] || artwork.discipline.en;
  const medium = artwork.medium[language] || artwork.medium.en;
  const description = artwork.description[language] || artwork.description.en;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#02050d]/88 px-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] md:px-8 md:py-10"
    >
      <div className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#e5b96f]/25 bg-[#080d18] shadow-[0_28px_90px_rgba(0,0,0,0.9)]">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
            <span className="font-semibold text-[#e5b96f] whitespace-nowrap">
              {copy.plate} {artwork.plateNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate text-slate-200">{discipline}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden font-mono tabular-nums sm:inline">
              {currentIndex + 1} / {CUSTOM_GALLERY_ARTWORKS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            onMouseEnter={playHoverSound}
            aria-label={copy.close}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition-colors duration-150 hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* Main 2-column gallery inspection stage */}
        <div className="custom-scrollbar grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1.2fr_1fr]">
          {/* Framed High-Resolution Artwork */}
          <div className="flex items-center justify-center bg-[#050811] p-5 md:p-8">
            <div className="relative overflow-hidden rounded-lg border border-[#e5b96f]/35 bg-[#060a14] p-2 shadow-[0_18px_50px_rgba(0,0,0,0.75)]">
              <img
                src={artwork.imageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="max-h-[44vh] w-auto rounded object-contain md:max-h-[60vh]"
              />
            </div>
          </div>

          {/* Museum Curatorial Note & Wall Placement Control */}
          <div className="flex flex-col justify-between border-t border-white/10 bg-[#0b1220] p-5 md:border-t-0 md:border-l md:p-7">
            <div className="space-y-4">
              <p className="text-xs font-medium" style={{ color: artwork.accentColor }}>
                {discipline}
              </p>

              <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-white [text-wrap:balance]">
                {title}
              </h2>

              <p className="text-sm leading-relaxed text-slate-300">{description}</p>

              <div className="border-t border-white/10 pt-3.5 text-xs text-slate-400">
                <span className="font-semibold text-slate-300">{copy.mediumLabel}: </span>
                <span>{medium}</span>
              </div>

              {/* Interactive Library Wall Distribution Control */}
              <div className="space-y-2 border-t border-white/10 pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="artwork-slot-select"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#e5b96f]"
                  >
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span>{copy.locationLabel}</span>
                  </label>
                  {isCustomLayout && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        onResetGalleryLayout();
                      }}
                      onMouseEnter={playHoverSound}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
                    >
                      <RotateCcw aria-hidden="true" className="h-3 w-3" />
                      <span>{copy.resetLayout}</span>
                    </button>
                  )}
                </div>

                <select
                  id="artwork-slot-select"
                  value={currentSlotId ?? ''}
                  onChange={(e) => {
                    playClickSound();
                    onMoveArtworkToSlot(artwork.id, e.target.value);
                  }}
                  className="h-10 w-full cursor-pointer rounded-lg border border-white/15 bg-[#070b14] px-3 text-xs text-slate-100 transition-colors hover:border-[#e5b96f]/50 focus-visible:border-[#e5b96f] focus-visible:outline-none"
                >
                  {GALLERY_WALL_SLOTS.map((slot) => {
                    const occupantId = assignments[slot.id];
                    const occupant = occupantId ? artworkById.get(occupantId) : undefined;
                    const slotLabel = slot.label[language] || slot.label.en;
                    const occupantTitle = occupant
                      ? occupant.title[language] || occupant.title.en
                      : '';
                    const suffix =
                      occupant && occupant.id !== artwork.id ? ` (${occupantTitle})` : '';
                    return (
                      <option key={slot.id} value={slot.id} className="bg-[#070b14] text-slate-100">
                        {slotLabel}
                        {suffix}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  onClose();
                  onNavigateSection(artwork.linkedSection);
                }}
                onMouseEnter={playHoverSound}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#e5b96f] px-4 text-xs font-semibold text-slate-950 whitespace-nowrap transition-colors duration-150 hover:bg-[#f0cc8b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
              >
                <span>{copy.cta}</span>
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  onMouseEnter={playHoverSound}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
                >
                  <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{copy.prev}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  onMouseEnter={playHoverSound}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors hover:border-white/25 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5b96f]"
                >
                  <span>{copy.next}</span>
                  <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArtworkLightbox;
