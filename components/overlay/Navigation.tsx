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
      className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 max-w-[94vw] transition-all duration-200 ${
        hidden
          ? 'pointer-events-none translate-y-3 opacity-0'
          : 'pointer-events-auto translate-y-0 opacity-100'
      }`}
    >
      <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-[#070b14]/92 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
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
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 md:text-sm ${
                isActive
                  ? 'bg-white/14 text-white'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <item.Icon
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-cyan-300' : ''}`}
              />
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}

        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-white/12" />

        <button
          type="button"
          onClick={() => {
            onNavigate(nextItem.id);
            playClickSound();
          }}
          onMouseEnter={playHoverSound}
          aria-label={`${nextLabel}: ${nextItem.label}`}
          className="inline-flex h-10 items-center gap-1 rounded-lg bg-cyan-400 px-3.5 text-xs font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:text-sm"
        >
          <span className="hidden md:inline">{nextLabel}</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
