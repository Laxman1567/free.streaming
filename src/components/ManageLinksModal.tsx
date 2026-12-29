import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Upload, X } from 'lucide-react';
import {
  ACCESS_MODELS,
  AccessModel,
  CATEGORIES,
  CategoryId,
  DirectorySite,
  INITIAL_SITES,
  REGIONS,
  RegionId,
  isSafeHttpUrl,
  normalizeUrlKey,
} from '../data/directory';

interface ManageLinksModalProps {
  isOpen: boolean;
  editingSite: DirectorySite | null;
  existingSites: DirectorySite[];
  onClose: () => void;
  onSaveSite: (site: DirectorySite) => Promise<string | null>;
  onBulkAddSites: (sites: DirectorySite[]) => Promise<{ addedCount: number; error?: string }>;
  onResetDefaults: () => Promise<string | null>;
}

export function ManageLinksModal({
  isOpen,
  editingSite,
  existingSites,
  onClose,
  onSaveSite,
  onBulkAddSites,
  onResetDefaults,
}: ManageLinksModalProps) {
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<CategoryId>('Movies & Shows');
  const [region, setRegion] = useState<RegionId>('United States');
  const [access, setAccess] = useState<AccessModel>('Free');
  const [language, setLanguage] = useState('English');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [bulkText, setBulkText] = useState('');
  const [bulkCategory, setBulkCategory] = useState<CategoryId>('Movies & Shows');
  const [bulkRegion, setBulkRegion] = useState<RegionId>('United States');
  const [bulkAccess, setBulkAccess] = useState<AccessModel>('Free');
  const [bulkNotice, setBulkNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setBulkNotice(null);
    setConfirmReset(false);
    if (editingSite) {
      setActiveTab('single');
      setName(editingSite.name);
      setUrl(editingSite.url);
      setCategory(editingSite.category);
      setRegion(editingSite.region);
      setAccess(editingSite.access);
      setLanguage(editingSite.language);
      setDescription(editingSite.description);
    } else {
      setName('');
      setUrl('');
      setCategory('Movies & Shows');
      setRegion('United States');
      setAccess('Free');
      setLanguage('English');
      setDescription('');
    }
  }, [isOpen, editingSite]);

  if (!isOpen) return null;

  const normalizeInputUrl = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = name.trim();
    const normalizedUrl = normalizeInputUrl(url);
    if (!cleanName) {
      setFormError('Site name is required.');
      return;
    }
    if (!isSafeHttpUrl(normalizedUrl)) {
      setFormError('Please enter a valid http:// or https:// website URL.');
      return;
    }

    const incomingKey = normalizeUrlKey(normalizedUrl);
    const duplicate = existingSites.find(
      (s) => normalizeUrlKey(s.url) === incomingKey && s.id !== editingSite?.id
    );
    if (duplicate) {
      setFormError(`"${duplicate.name}" already uses this URL. Every site link must be unique.`);
      return;
    }

    const sitePayload: DirectorySite = {
      id: editingSite ? editingSite.id : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      url: normalizedUrl,
      category,
      region,
      access,
      language: language.trim() || 'Multi-language',
      description:
        description.trim() ||
        `${category} source indexed for ${region}.`,
    };

    const err = await onSaveSite(sitePayload);
    if (err) {
      setFormError(err);
      return;
    }
    onClose();
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkNotice(null);

    const lines = bulkText
      .split('\n')
      .map((l) => l.trim().replace(/^-\s*/, ''))
      .filter(Boolean);

    if (lines.length === 0) {
      setBulkNotice('Paste at least one URL or "Name | URL" line.');
      return;
    }

    const parsed: DirectorySite[] = [];
    for (const line of lines) {
      const parts = line.split('|').map((p) => p.trim());
      let itemName = '';
      let rawUrl = '';
      let itemCategory: CategoryId = bulkCategory;
      let itemRegion: RegionId = bulkRegion;

      if (parts.length >= 2) {
        itemName = parts[0];
        rawUrl = normalizeInputUrl(parts[1]);
        if (parts[2] && CATEGORIES.includes(parts[2] as CategoryId)) {
          itemCategory = parts[2] as CategoryId;
        }
        if (parts[3] && REGIONS.includes(parts[3] as RegionId)) {
          itemRegion = parts[3] as RegionId;
        }
      } else {
        rawUrl = normalizeInputUrl(parts[0]);
        try {
          const parsedUrl = new URL(rawUrl);
          itemName = parsedUrl.hostname.replace(/^www\./, '');
        } catch {
          continue;
        }
      }

      try {
        new URL(rawUrl);
      } catch {
        continue;
      }

      parsed.push({
        id: `bulk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: itemName,
        url: rawUrl,
        category: itemCategory,
        region: itemRegion,
        access: bulkAccess,
        language: itemRegion,
        description: `${itemCategory} · ${itemRegion}`,
      });
    }

    if (parsed.length === 0) {
      setBulkNotice('No valid URLs detected. Check formatting and try again.');
      return;
    }

    const { addedCount, error } = await onBulkAddSites(parsed);
    if (error) {
      setBulkNotice(error);
      return;
    }
    setBulkText('');
    setBulkNotice(
      addedCount > 0
        ? `Added ${addedCount} unique ${addedCount === 1 ? 'site' : 'sites'} to the directory.`
        : 'All pasted URLs already exist in the directory.'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-links-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/12 bg-[#12141B] text-[#F3F4F6] shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 id="manage-links-title" className="font-display text-lg font-semibold text-white">
              {editingSite ? `Edit ${editingSite.name}` : 'Add & Manage Website Links'}
            </h2>
            <p className="text-xs text-zinc-400">
              Duplicate URLs are automatically filtered to keep every site unique.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!editingSite && (
          <div className="flex items-center gap-2 border-b border-white/10 px-6 py-3">
            <button
              type="button"
              onClick={() => setActiveTab('single')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'single'
                  ? 'bg-amber-500 text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Single Website</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bulk')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'bulk'
                  ? 'bg-amber-500 text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bulk Paste Links</span>
            </button>
          </div>
        )}

        <div className="p-6">
          {activeTab === 'single' ? (
            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="site-name" className="block text-xs font-medium text-zinc-300">
                    Website Name
                  </label>
                  <input
                    id="site-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Example Site"
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="site-url" className="block text-xs font-medium text-zinc-300">
                    Website URL
                  </label>
                  <input
                    id="site-url"
                    type="text"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="site-category" className="block text-xs font-medium text-zinc-300">
                    Category
                  </label>
                  <select
                    id="site-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryId)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="site-region" className="block text-xs font-medium text-zinc-300">
                    Region
                  </label>
                  <select
                    id="site-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value as RegionId)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="site-access" className="block text-xs font-medium text-zinc-300">
                    Access
                  </label>
                  <select
                    id="site-access"
                    value={access}
                    onChange={(e) => setAccess(e.target.value as AccessModel)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {ACCESS_MODELS.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="site-language" className="block text-xs font-medium text-zinc-300">
                  Languages
                </label>
                <input
                  id="site-language"
                  type="text"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  placeholder="English / Hindi / Multi-language"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="site-desc" className="block text-xs font-medium text-zinc-300">
                  Short Description
                </label>
                <textarea
                  id="site-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief summary of what this site streams or provides..."
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {!editingSite ? (
                  <div>
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Restore {INITIAL_SITES.length} Default Sites</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const err = await onResetDefaults();
                            if (err) {
                              setFormError(err);
                              return;
                            }
                            setConfirmReset(false);
                            onClose();
                          }}
                          className="rounded-md bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-500/30 cursor-pointer"
                        >
                          Confirm Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    {editingSite ? 'Save Changes' : 'Add Website'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="bulk-cat" className="block text-xs font-medium text-zinc-300">
                    Default Category
                  </label>
                  <select
                    id="bulk-cat"
                    value={bulkCategory}
                    onChange={(e) => setBulkCategory(e.target.value as CategoryId)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bulk-reg" className="block text-xs font-medium text-zinc-300">
                    Default Region
                  </label>
                  <select
                    id="bulk-reg"
                    value={bulkRegion}
                    onChange={(e) => setBulkRegion(e.target.value as RegionId)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bulk-acc" className="block text-xs font-medium text-zinc-300">
                    Default Access
                  </label>
                  <select
                    id="bulk-acc"
                    value={bulkAccess}
                    onChange={(e) => setBulkAccess(e.target.value as AccessModel)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    {ACCESS_MODELS.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="bulk-urls" className="block text-xs font-medium text-zinc-300">
                  Paste Website Links (one per line, or Name | URL | Category | Region)
                </label>
                <textarea
                  id="bulk-urls"
                  rows={6}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`https://example.com/\nExample Anime | https://example.org/ | Anime | United States\nExample Game | https://example.net/ | Free Games | United States`}
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0D0F14] px-3.5 py-2.5 font-mono-tabular text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              {bulkNotice && (
                <p className="text-xs font-medium text-amber-300">{bulkNotice}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  Done
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Import Unique Links
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
