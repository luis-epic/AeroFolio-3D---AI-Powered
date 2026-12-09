import React from 'react';
import {
  BookOpen,
  BrainCircuit,
  ChevronRight,
  House,
  Laptop,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import { Section } from '../../types';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';

interface NavigationProps {
  activeSection: Section;
  onNavigate: (section: Section) => void;
  labels: Record<Section, string>;
  nextLabel: string;
  hidden?: boolean;
}

const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  onNavigate,
  labels,
  nextLabel,
  hidden = false,
}) => {
  const navItems: { id: Section; label: string; Icon: LucideIcon }[] = [
    { id: 'home', label: labels.home, Icon: House },
    { id: 'projects', label: labels.projects, Icon: Laptop },
    { id: 'about', label: labels.about, Icon: BrainCircuit },
    { id: 'library', label: labels.library, Icon: BookOpen },
    { id: 'contact', label: labels.contact, Icon: Smartphone },
  ];

  const activeIndex = navItems.findIndex((item) => item.id === activeSection);
  const nextItem = navItems[(activeIndex + 1) % navItems.length];

  return (
    <nav
      aria-label="Main"
      className={`fixed inset-x-0 bottom-0 z-40 transition-all duration-200 md:inset-x-auto md:bottom-5 md:left-1/2 md:max-w-[94vw] md:-translate-x-1/2 ${
        hidden
          ? 'pointer-events-none translate-y-4 opacity-0'
          : 'pointer-events-auto translate-y-0 opacity-100'
      }`}
    >
      {/* Mobile: Edge-to-edge ergonomic Bottom Tab Bar with icons + labels | Desktop: Floating dock */}
      <div className="grid grid-cols-5 items-stretch border-t border-white/12 bg-[#070b14]/96 px-1 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+0.25rem)] shadow-[0_-8px_28px_rgba(0,0,0,0.55)] md:flex md:items-center md:gap-1 md:rounded-xl md:border md:bg-[#070b14]/92 md:p-1.5 md:shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                playClickSound();
              }}
              onMouseEnter={playHoverSound}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 md:h-10 md:min-h-0 md:flex-row md:gap-2 md:px-3.5 md:py-0 md:text-sm md:whitespace-nowrap md:shrink-0 ${
                isActive
                  ? 'text-white md:bg-white/14'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {/* Mobile active indicator bar */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 h-0.5 w-6 rounded-full bg-cyan-400 md:hidden"
                />
              )}
              <item.Icon
                aria-hidden="true"
                className={`h-[19px] w-[19px] shrink-0 md:h-4 md:w-4 ${isActive ? 'text-cyan-300' : ''}`}
              />
              <span className="max-w-full truncate text-[10px] font-medium leading-none tracking-tight md:text-sm md:leading-normal md:tracking-normal">
                {item.label}
              </span>
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px bg-white/12 md:block" />

        <button
          type="button"
          onClick={() => {
            onNavigate(nextItem.id);
            playClickSound();
          }}
          onMouseEnter={playHoverSound}
          aria-label={`${nextLabel}: ${nextItem.label}`}
          className="hidden h-10 items-center gap-1 rounded-lg bg-cyan-400 px-3.5 text-sm font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:inline-flex"
        >
          <span>{nextLabel}</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
