import {
  Clapperboard,
  Crown,
  Gamepad2,
  Layers,
  Music,
  Smartphone,
  Sparkles,
  Tv,
} from 'lucide-react';
import { CategoryId } from '../data/directory';

interface CategoryIconProps {
  category: 'All' | CategoryId;
  className?: string;
  showBadge?: boolean;
  active?: boolean;
}

const BADGE_STYLES: Record<'All' | CategoryId, string> = {
  All: 'bg-white/10 text-white border-white/15',
  'Movies & Shows': 'bg-orange-500/15 text-orange-400 border-orange-500/35',
  Anime: 'bg-rose-500/15 text-rose-400 border-rose-500/35',
  'Live TV & Sports': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  'Paid Services': 'bg-violet-500/15 text-violet-400 border-violet-500/35',
  Apps: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/35',
  'Free Games': 'bg-sky-500/15 text-sky-400 border-sky-500/35',
  Music: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/35',
};

const ICON_COLOR: Record<'All' | CategoryId, string> = {
  All: 'text-zinc-300',
  'Movies & Shows': 'text-orange-400',
  Anime: 'text-rose-400',
  'Live TV & Sports': 'text-emerald-400',
  'Paid Services': 'text-violet-400',
  Apps: 'text-cyan-400',
  'Free Games': 'text-sky-400',
  Music: 'text-fuchsia-400',
};

export const CATEGORY_BUTTON_STYLES: Record<
  CategoryId,
  { active: string; inactive: string }
> = {
  'Movies & Shows': {
    active: 'bg-orange-500 text-zinc-950 border border-orange-400 font-semibold shadow-md shadow-orange-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-orange-500/70 hover:bg-orange-500/20 hover:text-orange-300 hover:shadow-md hover:shadow-orange-500/15',
  },
  Anime: {
    active: 'bg-rose-500 text-zinc-950 border border-rose-400 font-semibold shadow-md shadow-rose-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-rose-500/70 hover:bg-rose-500/20 hover:text-rose-300 hover:shadow-md hover:shadow-rose-500/15',
  },
  'Live TV & Sports': {
    active: 'bg-emerald-500 text-zinc-950 border border-emerald-400 font-semibold shadow-md shadow-emerald-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-emerald-500/70 hover:bg-emerald-500/20 hover:text-emerald-300 hover:shadow-md hover:shadow-emerald-500/15',
  },
  'Paid Services': {
    active: 'bg-violet-500 text-zinc-950 border border-violet-400 font-semibold shadow-md shadow-violet-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-violet-500/70 hover:bg-violet-500/20 hover:text-violet-300 hover:shadow-md hover:shadow-violet-500/15',
  },
  Apps: {
    active: 'bg-cyan-500 text-zinc-950 border border-cyan-400 font-semibold shadow-md shadow-cyan-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-cyan-500/70 hover:bg-cyan-500/20 hover:text-cyan-300 hover:shadow-md hover:shadow-cyan-500/15',
  },
  'Free Games': {
    active: 'bg-sky-500 text-zinc-950 border border-sky-400 font-semibold shadow-md shadow-sky-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-sky-500/70 hover:bg-sky-500/20 hover:text-sky-300 hover:shadow-md hover:shadow-sky-500/15',
  },
  Music: {
    active: 'bg-fuchsia-500 text-zinc-950 border border-fuchsia-400 font-semibold shadow-md shadow-fuchsia-500/20',
    inactive:
      'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-200 hover:border-fuchsia-500/70 hover:bg-fuchsia-500/20 hover:text-fuchsia-300 hover:shadow-md hover:shadow-fuchsia-500/15',
  },
};

export const CATEGORY_TILE_STYLES: Record<
  CategoryId,
  { stripe: string; active: string; inactive: string }
> = {
  'Movies & Shows': {
    stripe: 'bg-orange-500',
    active:
      'bg-orange-500/95 border-orange-400 text-zinc-950 shadow-lg shadow-orange-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-orange-500/70 hover:bg-orange-500/20 hover:shadow-lg hover:shadow-orange-500/15',
  },
  Anime: {
    stripe: 'bg-rose-500',
    active:
      'bg-rose-500/95 border-rose-400 text-zinc-950 shadow-lg shadow-rose-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-rose-500/70 hover:bg-rose-500/20 hover:shadow-lg hover:shadow-rose-500/15',
  },
  'Live TV & Sports': {
    stripe: 'bg-emerald-500',
    active:
      'bg-emerald-500/95 border-emerald-400 text-zinc-950 shadow-lg shadow-emerald-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-emerald-500/70 hover:bg-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/15',
  },
  'Paid Services': {
    stripe: 'bg-violet-500',
    active:
      'bg-violet-500/95 border-violet-400 text-zinc-950 shadow-lg shadow-violet-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-violet-500/70 hover:bg-violet-500/20 hover:shadow-lg hover:shadow-violet-500/15',
  },
  Apps: {
    stripe: 'bg-cyan-500',
    active:
      'bg-cyan-500/95 border-cyan-400 text-zinc-950 shadow-lg shadow-cyan-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-cyan-500/70 hover:bg-cyan-500/20 hover:shadow-lg hover:shadow-cyan-500/15',
  },
  'Free Games': {
    stripe: 'bg-sky-500',
    active:
      'bg-sky-500/95 border-sky-400 text-zinc-950 shadow-lg shadow-sky-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-sky-500/70 hover:bg-sky-500/20 hover:shadow-lg hover:shadow-sky-500/15',
  },
  Music: {
    stripe: 'bg-fuchsia-500',
    active:
      'bg-fuchsia-500/95 border-fuchsia-400 text-zinc-950 shadow-lg shadow-fuchsia-500/25',
    inactive:
      'bg-[#131722]/72 backdrop-blur-sm border-white/12 text-white hover:border-fuchsia-500/70 hover:bg-fuchsia-500/20 hover:shadow-lg hover:shadow-fuchsia-500/15',
  },
};

function renderIcon(category: 'All' | CategoryId, className: string) {
  switch (category) {
    case 'Movies & Shows':
      return <Clapperboard className={className} aria-hidden="true" />;
    case 'Anime':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Live TV & Sports':
      return <Tv className={className} aria-hidden="true" />;
    case 'Paid Services':
      return <Crown className={className} aria-hidden="true" />;
    case 'Apps':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'Free Games':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'Music':
      return <Music className={className} aria-hidden="true" />;
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}

export function CategoryIcon({
  category,
  className = 'h-3.5 w-3.5',
  showBadge = false,
  active = false,
}: CategoryIconProps) {
  if (showBadge) {
    return (
      <span
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${BADGE_STYLES[category]}`}
      >
        {renderIcon(category, 'h-4 w-4')}
      </span>
    );
  }

  const colorClass = active ? 'text-current' : ICON_COLOR[category];
  return renderIcon(category, `${className} shrink-0 ${colorClass}`);
}
