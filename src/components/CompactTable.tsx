import { ArrowUpRight, Check, Copy, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DirectorySite, REGION_CODES, extractDomain, isSafeHttpUrl } from '../data/directory';
import { CategoryIcon } from './CategoryIcon';
import { RegionFlag } from './RegionFlag';
import { SiteLogo } from './SiteLogo';

interface CompactTableProps {
  sites: DirectorySite[];
  manageMode: boolean;
  onEdit: (site: DirectorySite) => void;
  onDelete: (id: string) => void;
}

export function CompactTable({
  sites,
  manageMode,
  onEdit,
  onDelete,
}: CompactTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopySingle = async (site: DirectorySite) => {
    try {
      await navigator.clipboard.writeText(site.url);
      setCopiedId(site.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === site.id ? null : prev));
      }, 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#12141B]/72 backdrop-blur-sm">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-[#0E1016]/80 text-xs font-medium text-zinc-400">
            <th className="w-14 px-4 py-2.5 font-mono-tabular">#</th>
            <th className="px-4 py-2.5">Site Name</th>
            <th className="px-4 py-2.5">Category</th>
            <th className="px-4 py-2.5">Region</th>
            <th className="px-4 py-2.5">Server</th>
            <th className="px-4 py-2.5">URL</th>
            <th className="px-4 py-2.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/6">
          {sites.map((site, index) => {
            const domain = extractDomain(site.url);
            const regionCode = REGION_CODES[site.region] ?? site.region;
            const isCopied = copiedId === site.id;
            const safeUrl = isSafeHttpUrl(site.url) ? site.url : '#';
            const serverRegions =
              Array.isArray(site.regions) && site.regions.length > 0 ? site.regions : [site.region];
            const extraRegionsCount = Math.max(0, serverRegions.length - 1);
            const serverLabel =
              site.server ?? (serverRegions.length > 1 ? `${serverRegions.length} regions` : regionCode);
            return (
              <tr
                key={site.id}
                className="h-9 transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-1.5 font-mono-tabular text-xs text-zinc-500">
                  {String(index + 1).padStart(3, '0')}
                </td>
                <td className="px-4 py-1.5 font-medium text-white whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    <SiteLogo
                      name={site.name}
                      url={site.url}
                      logoUrl={site.logoUrl}
                      category={site.category}
                      size="sm"
                    />
                    <span>{site.name}</span>
                  </div>
                </td>
                <td className="px-4 py-1.5 text-xs text-zinc-200 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <CategoryIcon category={site.category} className="h-3.5 w-3.5" />
                    <span>{site.category}</span>
                  </div>
                </td>
                <td className="px-4 py-1.5 text-xs text-zinc-300 whitespace-nowrap">
                  <div
                    title={`Servers: ${serverRegions.join(', ')}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    <RegionFlag region={site.region} size="sm" />
                    <span className="font-mono-tabular text-zinc-400">{regionCode}</span>
                    <span>{site.region}</span>
                    {extraRegionsCount > 0 && (
                      <span className="rounded bg-white/8 px-1 py-px font-mono-tabular text-[10px] text-zinc-300">
                        +{extraRegionsCount}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-1.5 text-xs text-zinc-300 whitespace-nowrap">
                  <span
                    title={`Servers: ${serverRegions.join(', ')}`}
                    className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[11px]"
                  >
                    {serverLabel}
                  </span>
                </td>
                <td className="px-4 py-1.5 font-mono-tabular text-xs text-zinc-400 max-w-[240px] truncate">
                  {domain}
                </td>
                <td className="px-4 py-1.5 text-right whitespace-nowrap">
                  {manageMode ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(site)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(site.id)}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-red-300 hover:bg-red-500/15 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleCopySingle(site)}
                        aria-label={`Copy ${site.name} URL`}
                        className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
