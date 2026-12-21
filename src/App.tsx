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
import { AnimeLogo } from './components/AnimeLogo';
import { CompactTable } from './components/CompactTable';
import { FollowGate } from './components/FollowGate';
import type { AuthStatus, DirectorySummary } from './components/FollowGate';
import { ManageLinksModal } from './components/ManageLinksModal';
import { SiteCard } from './components/SiteCard';
import { TopBar } from './components/TopBar';
import {
  CATEGORIES,
  CategoryId,
  DirectorySite,
  REGIONS,
  REGION_CODES,
  RegionId,
  X_HANDLE,
  X_PROFILE_URL,
  deduplicateSites,
  siteMatchesRegion,
} from './data/directory';

function categoryAnchorId(cat: CategoryId): string {
  return `cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

const DEFAULT_SUMMARY: DirectorySummary = {
  totalUniqueSites: 0,
  categoryCount: CATEGORIES.length,
  regionCount: REGIONS.length,
};

const DEFAULT_AUTH: AuthStatus = {
  oauthConfigured: false,
  authenticated: false,
  isFollowing: false,
  isOwner: false,
  username: null,
  displayName: null,
  checkedAt: null,
  verifyError: null,
};

export default function App() {
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [summary, setSummary] = useState<DirectorySummary>(DEFAULT_SUMMARY);
  const [authStatus, setAuthStatus] = useState<AuthStatus>(DEFAULT_AUTH);
  const [sites, setSites] = useState<DirectorySite[]>([]);
  const [loadingSites, setLoadingSites] = useState(false);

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

  // Clear any legacy client-side bypass flag from earlier versions
  useEffect(() => {
    try {
      localStorage.removeItem('nachindhaa_follow_unlocked_v1');
      localStorage.removeItem('nachindhaa_directory_sites_v1');
      localStorage.removeItem('nachindhaa_directory_sites_v2');
      localStorage.removeItem('nachindhaa_directory_sites_v3');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const fetchProtectedDirectory = useCallback(async () => {
    setLoadingSites(true);
    try {
      const resp = await fetch('/api/directory', { credentials: 'include' });
      if (resp.status === 401 || resp.status === 403) {
        setSites([]);
        return false;
      }
      if (!resp.ok) {
        return false;
      }
      const data = (await resp.json()) as { sites?: DirectorySite[] };
      const clean = Array.isArray(data.sites) ? deduplicateSites(data.sites) : [];
      setSites(clean);
      setSummary((prev) => ({ ...prev, totalUniqueSites: clean.length }));
      return true;
    } catch {
      setSites([]);
      return false;
    } finally {
      setLoadingSites(false);
    }
  }, []);

  const refreshStatusAndAccess = useCallback(async () => {
    try {
      const [summaryRes, statusRes] = await Promise.all([
        fetch('/api/directory/summary', { credentials: 'include' }),
        fetch('/api/auth/status', { credentials: 'include' }),
      ]);

      if (summaryRes.ok) {
        const sData = (await summaryRes.json()) as DirectorySummary;
        setSummary({
          totalUniqueSites: sData.totalUniqueSites ?? 0,
          categoryCount: sData.categoryCount ?? CATEGORIES.length,
          regionCount: sData.regionCount ?? REGIONS.length,
        });
      }

      if (statusRes.ok) {
        const aData = (await statusRes.json()) as AuthStatus;
        setAuthStatus(aData);
        if (aData.authenticated && aData.isFollowing) {
          const allowed = await fetchProtectedDirectory();
          if (!allowed) {
            setAuthStatus((prev) => ({ ...prev, isFollowing: false }));
          }
        } else {
          setSites([]);
        }
      } else {
        setAuthStatus(DEFAULT_AUTH);
        setSites([]);
      }
    } catch {
      setAuthStatus(DEFAULT_AUTH);
      setSites([]);
    } finally {
      setLoadingAuth(false);
    }
  }, [fetchProtectedDirectory]);

  useEffect(() => {
    void refreshStatusAndAccess();
  }, [refreshStatusAndAccess]);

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

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setSites([]);
      setManageMode(false);
      await refreshStatusAndAccess();
    }
  };

  const uniqueSites = useMemo(() => deduplicateSites(sites), [sites]);

  const categoryCounts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      'Movies & Shows': 0,
      Anime: 0,
      Manga: 0,
      'Live TV & Sports': 0,
      'Paid Services': 0,
      Apps: 0,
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
        const hay = `${site.name} ${site.url} ${site.category} ${site.region} ${code}`.toLowerCase();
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
    const isEdit = Boolean(editingSite);
    const endpoint = isEdit
      ? `/api/directory/${encodeURIComponent(sitePayload.id)}`
      : '/api/directory';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const resp = await fetch(endpoint, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sitePayload),
      });
      const data = (await resp.json()) as { sites?: DirectorySite[]; error?: string };
      if (!resp.ok) {
        if (resp.status === 401 || resp.status === 403) {
          await refreshStatusAndAccess();
        }
        return data.error || 'Could not save website.';
      }
      if (Array.isArray(data.sites)) {
        const clean = deduplicateSites(data.sites);
        setSites(clean);
        setSummary((prev) => ({ ...prev, totalUniqueSites: clean.length }));
      }
      setEditingSite(null);
      return null;
    } catch {
      return 'Network error while saving website.';
    }
  };

  const handleBulkAddSites = async (
    incoming: DirectorySite[],
  ): Promise<{ addedCount: number; error?: string }> => {
    try {
      const resp = await fetch('/api/directory/bulk', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sites: incoming }),
      });
      const data = (await resp.json()) as {
        addedCount?: number;
        sites?: DirectorySite[];
        error?: string;
      };
      if (!resp.ok) {
        return { addedCount: 0, error: data.error || 'Bulk import failed.' };
      }
      if (Array.isArray(data.sites)) {
        const clean = deduplicateSites(data.sites);
        setSites(clean);
        setSummary((prev) => ({ ...prev, totalUniqueSites: clean.length }));
      }
      return { addedCount: data.addedCount ?? 0 };
    } catch {
      return { addedCount: 0, error: 'Network error during bulk import.' };
    }
  };

  const handleDeleteSite = async (id: string) => {
    setActionError(null);
    try {
      const resp = await fetch(`/api/directory/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await resp.json()) as { sites?: DirectorySite[]; error?: string };
      if (!resp.ok) {
        setActionError(data.error || 'Could not remove website.');
        return;
      }
      if (Array.isArray(data.sites)) {
        const clean = deduplicateSites(data.sites);
        setSites(clean);
        setSummary((prev) => ({ ...prev, totalUniqueSites: clean.length }));
      }
    } catch {
      setActionError('Network error while removing website.');
    }
  };

  const handleResetDefaults = async (): Promise<string | null> => {
    try {
      const resp = await fetch('/api/directory/reset', {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await resp.json()) as { sites?: DirectorySite[]; error?: string };
      if (!resp.ok) {
        return data.error || 'Could not restore defaults.';
      }
      if (Array.isArray(data.sites)) {
        const clean = deduplicateSites(data.sites);
        setSites(clean);
        setSummary((prev) => ({ ...prev, totalUniqueSites: clean.length }));
      }
      return null;
    } catch {
      return 'Network error while restoring defaults.';
    }
  };

  const handleSelectTopNavCategory = (cat: 'All' | CategoryId) => {
    setSelectedCategory(cat);
    const el = document.getElementById('directory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex items-center justify-center px-6">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <AnimeLogo className="h-8 w-8" />
          <span>Checking X follow verification...</span>
        </div>
      </div>
    );
  }

  // Strictly block access unless the server confirmed the visitor follows @_Nachindhaa
  if (!authStatus.authenticated || !authStatus.isFollowing) {
    return (
      <FollowGate
        summary={summary}
        authStatus={authStatus}
        onStatusRefresh={refreshStatusAndAccess}
      />
    );
  }

  const isOwner = authStatus.isOwner;

  return (
    <div id="top" className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6]">
      <TopBar
        activeCategory={selectedCategory}
        onSelectCategory={handleSelectTopNavCategory}
        onResetTop={() => {
          setSelectedCategory('All');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="mx-auto max-w-[1380px] px-5 sm:px-6 py-6 space-y-6">
        {/* Compact Workspace Header Bar */}
        <section className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#12141B] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-medium text-amber-400">
                16-Region Streaming Directory
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 font-medium">
                Verified @{authStatus.username}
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
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 px-3 py-2 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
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
        <section id="directory" className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

          {/* Categories Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-white/8 pb-4">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-white text-zinc-950 font-semibold'
                  : 'border border-white/10 bg-[#12141B] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <span>All Categories</span>
              <span className="font-mono-tabular opacity-75">
                {selectedRegion === 'All'
                  ? uniqueSites.length
                  : uniqueSites.filter((s) => siteMatchesRegion(s, selectedRegion)).length}
              </span>
            </button>

            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'border border-white/10 bg-[#12141B] text-zinc-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{category}</span>
                  <span className="font-mono-tabular opacity-75">
                    {categoryCounts[category]}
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
                    ? 'bg-white text-zinc-950 font-semibold'
                    : 'border border-white/10 bg-[#12141B] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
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
                        : 'border border-white/10 bg-[#12141B] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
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
                  className="rounded-md border border-white/10 bg-[#12141B] px-2.5 py-1 text-xs text-zinc-300 hover:border-amber-400/45 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {group.category}
                </button>
              ))}
            </div>
          )}

          {/* Divided Category Sections */}
          {loadingSites ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pt-2">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[74px] rounded-xl border border-white/10 bg-[#12141B] animate-pulse"
                />
              ))}
            </div>
          ) : groupedSections.length > 0 ? (
            <div className="space-y-8 pt-2">
              {groupedSections.map((group) => (
                <section
                  key={group.category}
                  id={categoryAnchorId(group.category)}
                  className="scroll-mt-20 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-3">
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
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {group.items.map((site) => (
                        <SiteCard
                          key={site.id}
                          site={site}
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
      <footer className="mt-14 border-t border-white/10 bg-[#0A0B0E]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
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
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3 w-3" aria-hidden="true" />
              <span>Sign Out</span>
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
