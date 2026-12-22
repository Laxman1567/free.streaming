import { useState } from 'react';
import { ArrowUpRight, Check, Copy, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import {
  CategoryId,
  DirectorySite,
  REGION_CODES,
  extractDomain,
  isSafeHttpUrl,
} from '../data/directory';
import { RegionFlag } from './RegionFlag';
import { SiteLogo } from './SiteLogo';

const CATEGORY_ACCENT: Record<
  CategoryId,
  {
    topBar: string;
    hoverBorder: string;
    openBtn: string;
    domainIcon: string;
    domainHover: string;
  }
> = {
  'Movies & Shows': {
    topBar: 'bg-orange-500',
    hoverBorder: 'hover:border-orange-500/55',
    openBtn: 'text-orange-400 hover:border-orange-400/60 hover:text-orange-300',
    domainIcon: 'text-orange-400/90',
    domainHover: 'hover:text-orange-400',
  },
  Anime: {
    topBar: 'bg-rose-500',
    hoverBorder: 'hover:border-rose-500/55',
    openBtn: 'text-rose-400 hover:border-rose-400/60 hover:text-rose-300',
    domainIcon: 'text-rose-400/90',
    domainHover: 'hover:text-rose-400',
  },
  Manga: {
    topBar: 'bg-sky-500',
    hoverBorder: 'hover:border-sky-500/55',
    openBtn: 'text-sky-400 hover:border-sky-400/60 hover:text-sky-300',
    domainIcon: 'text-sky-400/90',
    domainHover: 'hover:text-sky-400',
  },
  'Live TV & Sports': {
    topBar: 'bg-emerald-500',
    hoverBorder: 'hover:border-emerald-500/55',
    openBtn: 'text-emerald-400 hover:border-emerald-400/60 hover:text-emerald-300',
    domainIcon: 'text-emerald-400/90',
    domainHover: 'hover:text-emerald-400',
  },
  'Paid Services': {
    topBar: 'bg-violet-500',
    hoverBorder: 'hover:border-violet-500/55',
    openBtn: 'text-violet-400 hover:border-violet-400/60 hover:text-violet-300',
    domainIcon: 'text-violet-400/90',
    domainHover: 'hover:text-violet-400',
  },
  Apps: {
    topBar: 'bg-cyan-500',
    hoverBorder: 'hover:border-cyan-500/55',
    openBtn: 'text-cyan-400 hover:border-cyan-400/60 hover:text-cyan-300',
    domainIcon: 'text-cyan-400/90',
    domainHover: 'hover:text-cyan-400',
  },
};

interface SiteCardProps {
  site: DirectorySite;
  manageMode: boolean;
  onEdit: (site: DirectorySite) => void;
  onDelete: (id: string) => void;
}

export function SiteCard({ site, manageMode, onEdit, onDelete }: SiteCardProps) {
  const [copied, setCopied] = useState(false);
  const domain = extractDomain(site.url);
  const regionCode = REGION_CODES[site.region] ?? site.region;
  const safeUrl = isSafeHttpUrl(site.url) ? site.url : '#';
  const accent = CATEGORY_ACCENT[site.category] ?? CATEGORY_ACCENT['Movies & Shows'];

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
      className={`group relative flex flex-col justify-between gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#12141B] px-4 pb-3.5 pt-4 transition-all duration-200 ease-out hover:-translate-y-1.5 hover:translate-x-1 hover:shadow-lg hover:shadow-black/45 motion-reduce:transform-none ${accent.hoverBorder} hover:bg-[#171A24]`}
    >
      {/* Category-colored upper bar */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[3px] ${accent.topBar}`} />

      {/* Row 1: Website Logo + Website Name + Flag & Region Code */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <SiteLogo name={site.name} url={site.url} category={site.category} size="md" />
          <h3
            title={site.name}
            className="font-display text-[15px] font-semibold text-white truncate"
          >
            {site.name}
          </h3>
        </div>
        <span
          title={site.region}
          className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-medium text-zinc-400 shrink-0"
        >
          <RegionFlag region={site.region} size="sm" />
          <span>{regionCode}</span>
        </span>
      </div>

      {/* Row 2: Website Open Option + Copy / Manage */}
      <div className="flex items-center justify-between gap-2">
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${site.name} (${site.url})`}
          className={`inline-flex min-w-0 items-center gap-1.5 text-xs text-zinc-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm ${accent.domainHover}`}
        >
          <ExternalLink className={`h-3.5 w-3.5 shrink-0 ${accent.domainIcon}`} aria-hidden="true" />
          <span className="truncate font-mono-tabular">{domain}</span>
        </a>

        {manageMode ? (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(site)}
              aria-label={`Edit ${site.name}`}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(site.id)}
              aria-label={`Remove ${site.name}`}
              className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#1B1F2B] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${accent.openBtn}`}
            >
              <span>Open</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${site.name} link`}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#171A24] px-2.5 py-1 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
