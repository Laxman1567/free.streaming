import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Globe,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  SlidersHorizontal,
  Table2,
  X,
} from 'lucide-react';
import cartoonNightBg from './assets/images/cartoon_night_bg_1798558275371.jpg';
import { AnimeLogo } from './components/AnimeLogo';
import {
  CATEGORY_BUTTON_STYLES,
  CATEGORY_TILE_STYLES,
  CategoryIcon,
} from './components/CategoryIcon';
import { CompactTable } from './components/CompactTable';
import { FollowGate } from './components/FollowGate';
import { ManageLinksModal } from './components/ManageLinksModal';
import { RegionFlag } from './components/RegionFlag';
import { SiteCard } from './components/SiteCard';
import { TopBar } from './components/TopBar';
import {
  CATEGORIES,
  CategoryId,
  DirectorySite,
  INITIAL_SITES,
  REGIONS,
  REGION_CODES,
  RegionId,
  X_HANDLE,
  X_PROFILE_URL,
  deduplicateSites,
  isSafeHttpUrl,
  normalizeUrlKey,
  siteMatchesRegion,
} from './data/directory';

function categoryAnchorId(cat: CategoryId): string {
  return `cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

const UNLOCK_STORAGE_KEY = 'nachindhaa_follow_unlocked_v2';
const SITES_STORAGE_KEY = 'nachindhaa_directory_sites_v7';

function loadStoredSites(): DirectorySite[] {
  try {
    const raw = localStorage.getItem(SITES_STORAGE_KEY);
    if (!raw) return deduplicateSites(INITIAL_SITES);
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return deduplicateSites(INITIAL_SITES);
    const clean = deduplicateSites(parsed as DirectorySite[]);
    return clean.length > 0 ? clean : deduplicateSites(INITIAL_SITES);
  } catch {
    return deduplicateSites(INITIAL_SITES);
  }
}

function loadUnlockState(): boolean {
  try {
    return localStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(loadUnlockState);
  const [sites, setSites] = useState<DirectorySite[]>(loadStoredSites);

  const [selectedCategory, setSelectedCategory] = useState<'All' | CategoryId>('All');
  const [selectedRegion, setSelectedRegion] = useState<'All' | RegionId>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [manageMode, setManageMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<DirectorySite | null>(null);
  const [copiedVisible, setCopiedVisible] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const persistSites = useCallback((next: DirectorySite[]) => {
    const clean = deduplicateSites(next);
    setSites(clean);
    try {
      localStorage.setItem(SITES_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
    return clean;
  }, []);

  // Ctrl+K / Cmd+K search focus shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleUnlock = () => {
    setUnlocked(true);
    try {
      localStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const handleLockGate = () => {
    setUnlocked(false);
    setManageMode(false);
    try {
      localStorage.removeItem(UNLOCK_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const uniqueSites = useMemo(() => deduplicateSites(sites), [sites]);

  const categoryCounts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      'Movies & Shows': 0,
      Anime: 0,
      'Live TV & Sports': 0,
      'Paid Services': 0,
      Apps: 0,
      'Free Games': 0,
      Music: 0,
    };
    for (const s of uniqueSites) {
      if (selectedRegion === 'All' || siteMatchesRegion(s, selectedRegion)) {
        map[s.category] += 1;
      }
    }
    return map;
  }, [uniqueSites, selectedRegion]);

  const regionCounts = useMemo(() => {
    const map: Record<RegionId, number> = {
      'United States': 0,
      India: 0,
      Russia: 0,
      Germany: 0,
      France: 0,
      Brazil: 0,
      Japan: 0,
      'South Korea': 0,
      Spain: 0,
      Italy: 0,
      Poland: 0,
      Netherlands: 0,
      Portugal: 0,
      Finland: 0,
      Egypt: 0,
      Kurdistan: 0,
    };
    for (const s of uniqueSites) {
      for (const reg of REGIONS) {
        if (siteMatchesRegion(s, reg)) {
          map[reg] += 1;
        }
      }
    }
    return map;
  }, [uniqueSites]);

  const filteredSites = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return uniqueSites.filter((site) => {
      if (selectedCategory !== 'All' && site.category !== selectedCategory) {
        return false;
      }
      if (selectedRegion !== 'All' && !siteMatchesRegion(site, selectedRegion)) {
        return false;
      }
      if (query) {
        const code = REGION_CODES[site.region] ?? '';
        const serverRegions = Array.isArray(site.regions) ? site.regions.join(' ') : '';
        const hay = `${site.name} ${site.url} ${site.category} ${site.region} ${serverRegions} ${site.server ?? ''} ${code}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [uniqueSites, selectedCategory, selectedRegion, searchQuery]);

  const groupedSections = useMemo(() => {
    const catsToRender =
      selectedCategory === 'All' ? CATEGORIES : [selectedCategory];
    return catsToRender
      .map((category) => ({
        category,
        items: filteredSites.filter((site) => site.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredSites, selectedCategory]);

  const formatVisibleTextExport = () => {
    const header = [
      `nikAA — All 16 Regions (Deduplicated Unique Index)`,
      `Total Unique Sites: ${filteredSites.length}`,
      `Category: ${selectedCategory} | Region: ${selectedRegion}`,
      `==================================================`,
      '',
    ];

    const body: string[] = [];
    for (const group of groupedSections) {
      body.push(`[${group.category}] (${group.items.length})`);
      for (const item of group.items) {
        body.push(`- ${item.name} | ${item.url}`);
      }
      body.push('');
    }

    return [...header, ...body].join('\n');
  };

  const handleCopyVisibleLinks = async () => {
    if (filteredSites.length === 0) return;
    const text = formatVisibleTextExport();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedVisible(true);
      window.setTimeout(() => setCopiedVisible(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedVisible(true);
        window.setTimeout(() => setCopiedVisible(false), 2500);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleDownloadTxt = () => {
    if (filteredSites.length === 0) return;
    const content = formatVisibleTextExport();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slugCat =
      selectedCategory === 'All'
        ? 'all'
        : selectedCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slugReg =
      selectedRegion === 'All'
        ? '16-regions'
        : selectedRegion.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = blobUrl;
    link.download = `nikaa-${slugCat}-${slugReg}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  const handleSaveSite = async (sitePayload: DirectorySite): Promise<string | null> => {
    setActionError(null);
    if (!isSafeHttpUrl(sitePayload.url)) {
      return 'A valid http:// or https:// URL is required.';
    }
    const isEdit = Boolean(editingSite);
    const key = normalizeUrlKey(sitePayload.url);
    const duplicate = uniqueSites.find(
      (s) => normalizeUrlKey(s.url) === key && (!isEdit || s.id !== sitePayload.id),
    );
    if (duplicate) {
      return 'This website URL already exists in the directory.';
    }

    const next = isEdit
      ? uniqueSites.map((s) => (s.id === sitePayload.id ? sitePayload : s))
      : [sitePayload, ...uniqueSites];
    persistSites(next);
    setEditingSite(null);
    return null;
  };

  const handleBulkAddSites = async (
    incoming: DirectorySite[],
  ): Promise<{ addedCount: number; error?: string }> => {
    const existingKeys = new Set(uniqueSites.map((s) => normalizeUrlKey(s.url)));
    const added: DirectorySite[] = [];
    for (const site of incoming) {
      if (!isSafeHttpUrl(site.url)) continue;
      const key = normalizeUrlKey(site.url);
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        added.push(site);
      }
    }
    if (added.length > 0) {
      persistSites([...added, ...uniqueSites]);
    }
    return { addedCount: added.length };
  };

  const handleDeleteSite = async (id: string) => {
    setActionError(null);
    persistSites(uniqueSites.filter((s) => s.id !== id));
  };

  const handleResetDefaults = async (): Promise<string | null> => {
    setActionError(null);
    try {
      localStorage.removeItem(SITES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSites(deduplicateSites(INITIAL_SITES));
    return null;
  };

  const handleJumpToCategory = (cat: CategoryId) => {
    if (selectedCategory === 'All') {
      const target = document.getElementById(categoryAnchorId(cat));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    setSelectedCategory(cat);
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedRegion('All');
    setSearchQuery('');
  };

  if (!unlocked) {
    return (
      <FollowGate
        summary={{
          totalUniqueSites: uniqueSites.length,
          categoryCount: CATEGORIES.length,
          regionCount: REGIONS.length,
        }}
        onUnlock={handleUnlock}
      />
    );
  }

  const isOwner = true;

  return (
    <div id="top" className="relative min-h-screen bg-[#0A0B0E] text-[#F3F4F6]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-70"
        style={{ backgroundImage: `url(${cartoonNightBg})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#0A0B0E]/50"
      />
      <TopBar
        onResetTop={() => {
          setSelectedCategory('All');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="relative z-10 mx-auto max-w-[1600px] px-4 sm:px-6 py-5 space-y-5">
        {/* Compact Workspace Header Bar */}
        <section className="flex flex-col gap-4 rounded-2xl border border-white/12 bg-[#12141B]/72 backdrop-blur-sm px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-medium text-amber-400">
                16-Region Streaming Directory
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 font-medium">
                Access Granted
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={X_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline decoration-white/25 underline-offset-4"
              >
                {X_HANDLE}
              </a>
            </div>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
              All 16 Regions — Deduplicated Unique Index
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-7">
            <div>
              <p className="text-[11px] text-zinc-400">Total Unique Sites</p>
              <p className="font-mono-tabular text-lg font-semibold text-white">
                {uniqueSites.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-400">Visible</p>
              <p className="font-mono-tabular text-lg font-semibold text-amber-400">
                {filteredSites.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSite(null);
                    setIsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Link</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleLockGate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lock Gate</span>
              </button>
            </div>
          </div>
        </section>

        {actionError && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
          >
            {actionError}
          </div>
        )}

        {/* Search, Grid Cards / Compact Table, Copy Visible Links, Download .TXT */}
        <section id="directory" className="scroll-mt-16 space-y-4">
          <div className="sticky top-[61px] z-30 -mx-4 sm:-mx-6 flex flex-col gap-3 border-b border-white/10 bg-[#0A0B0E]/95 px-4 sm:px-6 py-3 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
            {/* Search Bar with Ctrl+K hint */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search unique sites, domains, categories, or regions..."
                aria-label="Search unique sites"
                className="w-full rounded-lg border border-white/12 bg-[#12141B] py-2 pl-9 pr-16 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono-tabular text-[11px] text-zinc-500">
                  Ctrl+K
                </span>
              )}
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Display layout"
                className="inline-flex items-center rounded-lg border border-white/12 bg-[#12141B] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Grid Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'table'
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Compact Table</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyVisibleLinks}
                disabled={filteredSites.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#12141B] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-amber-400/50 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedVisible ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-400">
                      Copied {filteredSites.length}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Copy Visible Links</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadTxt}
                disabled={filteredSites.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#12141B] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-amber-400/50 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Download .TXT</span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => setManageMode((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    manageMode
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-white/12 bg-[#12141B] text-zinc-300 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{manageMode ? 'Done' : 'Edit'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Categories Tile Grid */}
          <div className="grid grid-cols-2 gap-3 border-b border-white/8 pb-4 sm:grid-cols-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`group relative flex min-h-[84px] flex-col justify-center gap-1 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:translate-x-0.5 motion-reduce:transform-none cursor-pointer ${
                selectedCategory === 'All'
                  ? 'border-white bg-white/95 text-zinc-950 shadow-lg shadow-white/15'
                  : 'border-white/12 bg-[#131722]/72 backdrop-blur-sm text-white hover:border-amber-400/60 hover:bg-amber-500/15'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-1 ${
                  selectedCategory === 'All' ? 'bg-zinc-950/20' : 'bg-white/60'
                }`}
              />
              <CategoryIcon
                category="All"
                className="h-5 w-5"
                active={selectedCategory === 'All'}
              />
              <span className="font-display text-sm sm:text-[15px] font-bold leading-tight">
                Categories
              </span>
              <span
                className={`font-mono-tabular text-xs ${
                  selectedCategory === 'All' ? 'text-zinc-700' : 'text-zinc-400'
                }`}
              >
                {selectedRegion === 'All'
                  ? uniqueSites.length
                  : uniqueSites.filter((s) => siteMatchesRegion(s, selectedRegion)).length}{' '}
                entries
              </span>
            </button>

            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const style = CATEGORY_TILE_STYLES[category];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`group relative flex min-h-[84px] flex-col justify-center gap-1 overflow-hidden rounded-xl border px-4 py-3 pl-5 text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:translate-x-0.5 motion-reduce:transform-none cursor-pointer ${
                    active ? style.active : style.inactive
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1.5 ${
                      active ? 'bg-black/20' : style.stripe
                    }`}
                  />
                  <CategoryIcon category={category} className="h-5 w-5" active={active} />
                  <span className="font-display text-sm sm:text-[15px] font-bold leading-tight truncate">
                    {category}
                  </span>
                  <span
                    className={`font-mono-tabular text-xs ${
                      active ? 'text-zinc-900/80' : 'text-zinc-400'
                    }`}
                  >
                    {categoryCounts[category]} entries
                  </span>
                </button>
              );
            })}
          </div>

          {/* Select Region (All 16 Regions Pre-Loaded) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                <Globe className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Select Region (All 16 Regions)</span>
              </div>
              <span className="font-mono-tabular text-xs text-zinc-400">
                {uniqueSites.length} Unique Sites
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedRegion('All')}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedRegion === 'All'
                    ? 'bg-white/95 text-zinc-950 font-semibold'
                    : 'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <RegionFlag region="All" />
                <span>All Regions</span>
                <span className="font-mono-tabular opacity-75">{uniqueSites.length}</span>
              </button>

              {REGIONS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedRegion(region)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-zinc-950 font-semibold'
                        : 'border border-white/12 bg-[#12141B]/72 backdrop-blur-sm text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <RegionFlag region={region} size="sm" />
                    <span className="font-mono-tabular text-[11px] opacity-70">
                      {REGION_CODES[region]}
                    </span>
                    <span>{region}</span>
                    <span className="font-mono-tabular opacity-75">
                      {regionCounts[region]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Jump to Category Bar */}
          {selectedCategory === 'All' && groupedSections.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="text-zinc-500 font-medium mr-1">Jump to Category:</span>
              {groupedSections.map((group) => (
                <button
                  key={group.category}
                  type="button"
                  onClick={() => handleJumpToCategory(group.category)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 hover:translate-x-0.5 motion-reduce:transform-none whitespace-nowrap cursor-pointer ${CATEGORY_BUTTON_STYLES[group.category].inactive}`}
                >
                  <CategoryIcon category={group.category} className="h-3.5 w-3.5" />
                  <span>{group.category}</span>
                </button>
              ))}
            </div>
          )}

          {/* Divided Category Sections */}
          {groupedSections.length > 0 ? (
            <div className="space-y-8 pt-2">
              {groupedSections.map((group) => (
                <section
                  key={group.category}
                  id={categoryAnchorId(group.category)}
                  className="scroll-mt-36 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-3">
                      <CategoryIcon category={group.category} showBadge />
                      <h2 className="font-display text-base sm:text-lg font-semibold text-white">
                        {group.category}
                      </h2>
                      <span className="font-mono-tabular text-xs font-medium text-amber-400">
                        {group.items.length}
                      </span>
                    </div>
                    {selectedCategory === 'All' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(group.category)}
                        className="text-xs text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
                      >
                        Focus category
                      </button>
                    )}
                  </div>

                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {group.items.map((site, idx) => (
                        <SiteCard
                          key={site.id}
                          site={site}
                          index={idx}
                          manageMode={isOwner && manageMode}
                          onEdit={(target) => {
                            setEditingSite(target);
                            setIsModalOpen(true);
                          }}
                          onDelete={handleDeleteSite}
                        />
                      ))}
                    </div>
                  ) : (
                    <CompactTable
                      sites={group.items}
                      manageMode={isOwner && manageMode}
                      onEdit={(target) => {
                        setEditingSite(target);
                        setIsModalOpen(true);
                      }}
                      onDelete={handleDeleteSite}
                    />
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#12141B] px-6 py-14 text-center">
              <p className="font-display text-lg font-semibold text-white">
                No matching websites found
              </p>
              <p className="mt-1.5 text-sm text-zinc-400">
                No sites match your current category, region, or search filters.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSite(null);
                      setIsModalOpen(true);
                    }}
                    className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white hover:border-amber-400/50 transition-colors cursor-pointer"
                  >
                    Add Site Here
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Quiet Footer with Anime Logo & Access Granted */}
      <footer className="relative z-10 mt-14 border-t border-white/10 bg-[#0A0B0E]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 sm:px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <AnimeLogo className="h-6 w-6 shrink-0" />
            <span className="font-display text-sm font-semibold text-white">
              Nachindhaa
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-medium">Access Granted</span>
            <span aria-hidden="true">·</span>
            <span>All 16 Regions Unique Index</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-zinc-300">
              {uniqueSites.length} unique sites
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
            >
              <span>{X_HANDLE} on X</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {isOwner && (
              <button
                type="button"
                onClick={() => {
                  setEditingSite(null);
                  setIsModalOpen(true);
                }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Manage Links
              </button>
            )}
            <button
              type="button"
              onClick={handleLockGate}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3 w-3" aria-hidden="true" />
              <span>Lock Gate</span>
            </button>
          </div>
        </div>
      </footer>

      {isOwner && (
        <ManageLinksModal
          isOpen={isModalOpen}
          editingSite={editingSite}
          existingSites={uniqueSites}
          onClose={() => {
            setIsModalOpen(false);
            setEditingSite(null);
          }}
          onSaveSite={handleSaveSite}
          onBulkAddSites={handleBulkAddSites}
          onResetDefaults={handleResetDefaults}
        />
      )}
    </div>
  );
}
