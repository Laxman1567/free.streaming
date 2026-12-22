import {
  BookOpen,
  Clapperboard,
  Crown,
  LayoutGrid,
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
  Manga: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
  'Live TV & Sports': 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  'Paid Services': 'bg-violet-500/15 text-violet-400 border-violet-500/35',
  Apps: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/35',
};

const ICON_COLOR: Record<'All' | CategoryId, string> = {
  All: 'text-zinc-300',
  'Movies & Shows': 'text-orange-400',
  Anime: 'text-rose-400',
  Manga: 'text-sky-400',
  'Live TV & Sports': 'text-emerald-400',
  'Paid Services': 'text-violet-400',
  Apps: 'text-cyan-400',
};

function renderIcon(category: 'All' | CategoryId, className: string) {
  switch (category) {
    case 'Movies & Shows':
      return <Clapperboard className={className} aria-hidden="true" />;
    case 'Anime':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Manga':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'Live TV & Sports':
      return <Tv className={className} aria-hidden="true" />;
    case 'Paid Services':
      return <Crown className={className} aria-hidden="true" />;
    case 'Apps':
      return <Smartphone className={className} aria-hidden="true" />;
    default:
      return <LayoutGrid className={className} aria-hidden="true" />;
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
