import { useState } from 'react';
import { ArrowUpRight, Check, Copy, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { DirectorySite, REGION_CODES, extractDomain, isSafeHttpUrl } from '../data/directory';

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
    <article className="group flex flex-col justify-between gap-2.5 rounded-xl border border-white/10 bg-[#12141B] px-3.5 py-3 transition-colors duration-150 hover:border-amber-500/45 hover:bg-[#171A24]">
      {/* Row 1: Website Name + Region Code */}
      <div className="flex items-center justify-between gap-2">
        <h3
          title={site.name}
          className="font-display text-sm font-semibold text-white truncate"
        >
          {site.name}
        </h3>
        <span
          title={site.region}
          className="font-mono-tabular text-[11px] font-medium text-zinc-400 shrink-0"
        >
          {regionCode}
        </span>
      </div>

      {/* Row 2: Website Open Option + Copy / Manage */}
      <div className="flex items-center justify-between gap-2">
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${site.name} (${site.url})`}
          className="inline-flex min-w-0 items-center gap-1.5 text-xs text-zinc-400 hover:text-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
        >
          <ExternalLink className="h-3 w-3 shrink-0 text-amber-400/90" aria-hidden="true" />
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
              className="inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-[#1B1F2B] px-2 py-1 text-[11px] font-medium text-amber-400 hover:border-amber-400/50 hover:text-amber-300 transition-colors whitespace-nowrap"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy ${site.name} link`}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#171A24] px-2 py-1 text-[11px] font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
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
