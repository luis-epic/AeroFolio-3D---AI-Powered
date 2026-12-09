import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { playHoverSound } from '../../utils/soundEngine';

interface ContactLinksProps {
  copy: {
    email: string;
    linkedin: string;
    github: string;
  };
}

const ContactLinks: React.FC<ContactLinksProps> = ({ copy }) => {
  const links = [
    { glyph: '@', label: 'Email', detail: copy.email, href: `mailto:${copy.email}`, external: false },
    { glyph: 'in', label: 'LinkedIn', detail: 'linkedin.com/in/luisepico', href: 'https://www.linkedin.com/in/luisepico/', external: true },
    { glyph: 'git', label: 'GitHub', detail: 'github.com/luis-epic', href: 'https://github.com/luis-epic', external: true },
  ];

  return (
    <ul className="w-full max-w-md space-y-3">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target={link.external ? '_blank' : undefined}
            rel={link.external ? 'noopener noreferrer' : undefined}
            onMouseEnter={playHoverSound}
            className="group flex min-h-[64px] w-full items-center gap-3.5 rounded-xl border border-white/12 bg-white/[0.03] p-3.5 transition-all duration-150 hover:border-emerald-400/50 hover:bg-emerald-500/[0.08] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 sm:gap-4 sm:p-4"
          >
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-400 font-mono text-sm font-bold text-slate-950"
            >
              {link.glyph}
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block font-display text-sm font-semibold text-white">{link.label}</span>
              <span className="block truncate font-mono text-xs text-slate-300">{link.detail}</span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-emerald-300 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default ContactLinks;
