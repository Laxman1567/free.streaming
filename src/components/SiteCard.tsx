import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Pencil, Trash2 } from 'lucide-react';
import {
  CategoryId,
  DirectorySite,
  REGION_CODES,
  extractDomain,
  isSafeHttpUrl,
} from '../data/directory';
import { RegionFlag } from './RegionFlag';
import { SiteLogo } from './SiteLogo';

const CATEGORY_SHORT_LABELS: Record<CategoryId, string> = {
  'Movies & Shows': 'MOVIES',
  Anime: 'ANIME',
  'Live TV & Sports': 'LIVE TV',
  'Paid Services': 'PAID',
  Apps: 'APPS',
  'Free Games': 'GAMES',
  Music: 'MUSIC',
};

const CATEGORY_ACCENT: Record<
  CategoryId,
  {
    topBar: string;
    hoverBorder: string;
    topBadge: string;
    labelText: string;
    domainText: string;
  }
> = {
  'Movies & Shows': {
    topBar: 'bg-orange-500',
    hoverBorder: 'hover:border-orange-500/60',
    topBadge: 'bg-orange-500 text-zinc-950',
    labelText: 'text-orange-400',
    domainText: 'hover:text-orange-400',
  },
  Anime: {
    topBar: 'bg-rose-500',
    hoverBorder: 'hover:border-rose-500/60',
    topBadge: 'bg-rose-500 text-zinc-950',
    labelText: 'text-rose-400',
    domainText: 'hover:text-rose-400',
  },
  'Free Games': {
    topBar: 'bg-sky-500',
    hoverBorder: 'hover:border-sky-500/60',
    topBadge: 'bg-sky-500 text-zinc-950',
    labelText: 'text-sky-400',
    domainText: 'hover:text-sky-400',
  },
  'Live TV & Sports': {
    topBar: 'bg-emerald-500',
    hoverBorder: 'hover:border-emerald-500/60',
    topBadge: 'bg-emerald-500 text-zinc-950',
    labelText: 'text-emerald-400',
    domainText: 'hover:text-emerald-400',
  },
  'Paid Services': {
    topBar: 'bg-violet-500',
    hoverBorder: 'hover:border-violet-500/60',
    topBadge: 'bg-violet-500 text-zinc-950',
    labelText: 'text-violet-400',
    domainText: 'hover:text-violet-400',
  },
  Apps: {
    topBar: 'bg-cyan-500',
    hoverBorder: 'hover:border-cyan-500/60',
    topBadge: 'bg-cyan-500 text-zinc-950',
    labelText: 'text-cyan-400',
    domainText: 'hover:text-cyan-400',
  },
  Music: {
    topBar: 'bg-fuchsia-500',
    hoverBorder: 'hover:border-fuchsia-500/60',
    topBadge: 'bg-fuchsia-500 text-zinc-950',
    labelText: 'text-fuchsia-400',
    domainText: 'hover:text-fuchsia-400',
  },
};

interface SiteCardProps {
  site: DirectorySite;
  index: number;
  manageMode: boolean;
  onEdit: (site: DirectorySite) => void;
  onDelete: (id: string) => void;
}

export function SiteCard({ site, index, manageMode, onEdit, onDelete }: SiteCardProps) {
  const [copied, setCopied] = useState(false);
  const domain = extractDomain(site.url);
  const regionCode = REGION_CODES[site.region] ?? site.region;
  const safeUrl = isSafeHttpUrl(site.url) ? site.url : '#';
  const accent = CATEGORY_ACCENT[site.category] ?? CATEGORY_ACCENT['Movies & Shows'];
  const shortLabel = CATEGORY_SHORT_LABELS[site.category] ?? 'SITE';
  const rankNumber = index + 1;
  const rankText = `#${String(rankNumber).padStart(3, '0')}`;
  const isTopRank = rankNumber <= 10;
  const serverRegions = Array.isArray(site.regions) && site.regions.length > 0 ? site.regions : [site.region];
  const extraRegionsCount = Math.max(0, serverRegions.length - 1);
  const serverTitle = `Servers: ${serverRegions.join(', ')}${site.server ? ` · ${site.server}` : ''}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(site.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <article
      className={`group relative flex min-h-[158px] flex-col justify-between overflow-hidden rounded-xl border border-white/12 bg-[#12141B]/72 backdrop-blur-sm p-4 pt-5 transition-all duration-200 ease-out hover:-translate-y-1.5 hover:translate-x-1 hover:shadow-lg hover:shadow-black/50 motion-reduce:transform-none ${accent.hoverBorder} hover:bg-[#171A24]/85`}
    >
      {/* Colored top bar per category */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[4px] ${accent.topBar}`} />

      {/* Row 1: Rank # Badge + Category Label + Copy / Manage */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono-tabular text-[11px] font-bold ${
              isTopRank
                ? accent.topBadge
                : 'border border-white/10 bg-[#1B1F2B] text-zinc-300'
            }`}
          >
            {rankText}
          </span>
          <span
            className={`truncate text-[11px] font-semibold tracking-wider uppercase ${accent.labelText}`}
          >
            {shortLabel}
          </span>
        </div>

        {manageMode ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(site)}
              aria-label={`Edit ${site.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(site.id)}
              aria-label={`Remove ${site.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleCopy}
            title={`Copy ${site.name} link`}
            aria-label={`Copy ${site.name} link`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#171A24] text-zinc-400 hover:border-white/25 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Row 2: Large Logo + Website Name + Flag & Region / Server */}
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center gap-3 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-md"
      >
        <SiteLogo
          name={site.name}
          url={site.url}
          logoUrl={site.logoUrl}
          category={site.category}
          size="lg"
        />
        <div className="min-w-0">
          <h3
            title={site.name}
            className="font-display text-base font-bold leading-tight text-white truncate"
          >
            {site.name}
          </h3>
          <p
            title={serverTitle}
            className="mt-1 flex items-center gap-1.5 font-mono-tabular text-[11px] font-medium text-zinc-400 min-w-0"
          >
            <RegionFlag region={site.region} size="sm" />
            <span className="shrink-0">{regionCode}</span>
            {extraRegionsCount > 0 && (
              <span className="shrink-0 rounded bg-white/8 px-1 py-px text-[10px] text-zinc-300">
                +{extraRegionsCount}
              </span>
            )}
          </p>
        </div>
      </a>

      {/* Row 3: Direct Clickable Domain Link + Server Label */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-1 min-w-0">
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${site.name} (${site.url})`}
          className={`inline-flex min-w-0 items-center gap-1 font-mono-tabular text-xs font-medium text-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm ${accent.domainText}`}
        >
          <span className="truncate">{domain}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
        {site.server && (
          <span
            title={serverTitle}
            className="shrink-0 truncate max-w-[115px] rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300"
          >
            {site.server}
          </span>
        )}
      </div>
    </article>
  );
}
