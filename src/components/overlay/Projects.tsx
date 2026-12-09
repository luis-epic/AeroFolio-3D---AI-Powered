import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface Project {
  id: number;
  title: string;
  tech: string;
  description: string;
  link?: string;
}

interface ProjectsProps {
  items: Project[];
  playClickSound: () => void;
  playHoverSound: () => void;
}

export const Projects: React.FC<ProjectsProps> = ({
  items,
  playClickSound,
  playHoverSound,
}) => {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      const maxScroll = scrollWidth - clientWidth;
      setScrollProgress(maxScroll > 0 ? scrollLeft / maxScroll : 0);
      setCanScrollLeft(scrollLeft > 5);
      setCanScrollRight(scrollLeft < maxScroll - 5);
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(measure);
    };

    measure();
    el.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [items]);

  const scroll = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    playClickSound();
    const scrollAmount = carouselRef.current.clientWidth * 0.78;
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col justify-between">
      {/* Subtle Carousel Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-2.5 md:px-6 md:py-3">
        <div className="flex items-center gap-3 md:gap-4">
          <span className="font-mono text-xs tabular-nums text-slate-400">
            {items.length} selected works
          </span>
          <div className="h-1 w-20 overflow-hidden rounded-full bg-white/10 sm:w-28">
            <div
              className="h-full origin-left rounded-full bg-cyan-400 transition-transform duration-150"
              style={{ transform: `scaleX(${Math.max(0.16, scrollProgress)})` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            onMouseEnter={() => canScrollLeft && playHoverSound()}
            aria-label="Previous projects"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-10 md:w-10 ${
              canScrollLeft
                ? 'border-white/15 bg-white/[0.04] text-slate-100 hover:border-cyan-400/50 hover:text-cyan-300'
                : 'cursor-not-allowed border-white/5 bg-transparent text-slate-600'
            }`}
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            onMouseEnter={() => canScrollRight && playHoverSound()}
            aria-label="Next projects"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 md:h-10 md:w-10 ${
              canScrollRight
                ? 'border-white/15 bg-white/[0.04] text-slate-100 hover:border-cyan-400/50 hover:text-cyan-300'
                : 'cursor-not-allowed border-white/5 bg-transparent text-slate-600'
            }`}
          >
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Editorial Project Track */}
      <div
        ref={carouselRef}
        className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-4 scroll-px-4 scroll-smooth md:gap-5 md:px-6 md:py-6 md:scroll-px-6"
      >
        {items.map((project, index) => {
          const stack = project.tech
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
          const numberLabel = String(index + 1).padStart(2, '0');

          return (
            <article
              key={project.id}
              onMouseEnter={playHoverSound}
              className="group custom-scrollbar flex w-[84vw] max-w-[340px] shrink-0 snap-center flex-col justify-between overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors duration-200 hover:border-cyan-400/45 hover:bg-white/[0.05] sm:w-[340px] md:w-[360px] md:snap-start md:p-6"
            >
              <div>
                <p className="font-mono text-xs tabular-nums text-cyan-400/90">
                  {numberLabel}
                </p>

                <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-white text-balance sm:text-xl">
                  {project.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:mt-3">
                  {project.description}
                </p>
              </div>

              <div className="mt-5 flex flex-col gap-3.5 border-t border-white/10 pt-4 sm:mt-6 sm:gap-4">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-400">
                  {stack.map((tech, idx) => (
                    <React.Fragment key={tech}>
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                      )}
                      <span>{tech}</span>
                    </React.Fragment>
                  ))}
                </p>

                {project.link ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      playClickSound();
                    }}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-cyan-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 md:h-10"
                  >
                    <span>View Project</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-4 text-sm font-medium text-slate-500 md:h-10"
                  >
                    Link Unavailable
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
