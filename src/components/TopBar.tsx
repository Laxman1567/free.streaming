import { ArrowUpRight } from 'lucide-react';
import { X_HANDLE, X_PROFILE_URL } from '../data/directory';
import { AnimeLogo } from './AnimeLogo';

interface TopBarProps {
  onResetTop: () => void;
}

export function TopBar({ onResetTop }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0B0E]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Circular Logo + Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onResetTop();
          }}
          className="group inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
        >
          <AnimeLogo className="h-8 w-8 transition-transform duration-500 ease-in-out group-hover:rotate-[360deg] motion-reduce:transform-none" />
          <span>Nachindhaa</span>
        </a>

        {/* Primary CTA */}
        <div className="flex items-center shrink-0">
          <a
            href={X_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <span>Follow {X_HANDLE}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
