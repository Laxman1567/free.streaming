import { ArrowUpRight } from 'lucide-react';
import { CategoryId, X_HANDLE, X_PROFILE_URL } from '../data/directory';
import { AnimeLogo } from './AnimeLogo';
import { CategoryIcon } from './CategoryIcon';

interface TopBarProps {
  activeCategory: 'All' | CategoryId;
  onSelectCategory: (category: 'All' | CategoryId) => void;
  onResetTop: () => void;
}

const NAV_ITEMS: Array<{ label: string; category: CategoryId }> = [
  { label: 'Movies', category: 'Movies & Shows' },
  { label: 'Anime', category: 'Anime' },
  { label: 'Manga', category: 'Manga' },
  { label: 'Live TV & Sports', category: 'Live TV & Sports' },
  { label: 'Apps', category: 'Apps' },
];

export function TopBar({ activeCategory, onSelectCategory, onResetTop }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0B0E]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        {/* Zone 1: Circular Logo + Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onResetTop();
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
        >
          <AnimeLogo className="h-8 w-8" />
          <span>Nachindhaa</span>
        </a>

        {/* Zone 2: Concise single-line Category Navigation */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                className={`inline-flex items-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm ${
                  isActive ? 'text-amber-400' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <CategoryIcon category={item.category} className="h-3.5 w-3.5" active={isActive} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA */}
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
