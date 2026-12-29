import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';
import cartoonNightBg from '../assets/images/cartoon_night_bg_1798558275371.jpg';
import { CATEGORIES, X_HANDLE, X_PROFILE_URL } from '../data/directory';
import {
  AnimeLogo,
  hasCustomLogo,
  resetCustomLogo,
  saveCustomLogoFromFile,
} from './AnimeLogo';
import { CategoryIcon } from './CategoryIcon';

export interface DirectorySummary {
  totalUniqueSites: number;
  categoryCount: number;
  regionCount: number;
}

interface FollowGateProps {
  summary: DirectorySummary;
  onUnlock: () => void;
}

export function FollowGate({ summary, onUnlock }: FollowGateProps) {
  const [unlocking, setUnlocking] = useState(false);
  const [isCustomLogo, setIsCustomLogo] = useState<boolean>(() => hasCustomLogo());
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoNotice, setLogoNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const finishUnlock = () => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onUnlock();
  };

  useEffect(() => {
    const onReturn = () => {
      if (unlocking && document.visibilityState === 'visible') {
        finishUnlock();
      }
    };

    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleFollowClick = () => {
    setUnlocking(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      finishUnlock();
    }, 1500);
  };

  const handleTriggerLogoUpload = () => {
    setLogoError(null);
    setLogoNotice(null);
    fileInputRef.current?.click();
  };

  const handleLogoFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setLogoError(null);
    setLogoNotice(null);
    try {
      await saveCustomLogoFromFile(file);
      setIsCustomLogo(true);
      setLogoNotice('Your custom logo has been saved.');
      window.setTimeout(() => setLogoNotice(null), 2500);
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : 'Could not update logo.',
      );
    }
  };

  const handleResetLogo = () => {
    resetCustomLogo();
    setIsCustomLogo(false);
    setLogoError(null);
    setLogoNotice('Default logo restored.');
    window.setTimeout(() => setLogoNotice(null), 2500);
  };

  return (
    <div className="relative min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex flex-col justify-between overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-75"
        style={{ backgroundImage: `url(${cartoonNightBg})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#0A0B0E]/45"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleLogoFileChange}
        className="sr-only"
        aria-label="Upload custom logo"
      />

      {/* Minimal Header */}
      <header className="relative z-10 border-b border-white/10 bg-[#0A0B0E]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-6 py-4">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <button
              type="button"
              onClick={handleTriggerLogoUpload}
              title="Click to upload your own logo"
              aria-label="Click to upload your own logo"
              className="group relative rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <AnimeLogo className="h-7 w-7 transition-transform duration-500 ease-in-out group-hover:rotate-[360deg] motion-reduce:transform-none" />
            </button>
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              Nachindhaa
            </span>
          </div>
          <span className="hidden sm:inline-block text-xs text-zinc-400 whitespace-nowrap shrink-0">
            Movies &amp; Shows · Anime · Live TV &amp; Sports · Paid Services · Apps · Free Games · Music
          </span>
          <a
            href={X_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{X_HANDLE}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Single-Step Follow Gate */}
      <main className="relative z-10 mx-auto flex w-full max-w-[680px] flex-1 items-center px-6 py-12">
        <section className="w-full rounded-2xl border border-white/12 bg-[#12141B]/72 backdrop-blur-md p-8 sm:p-10 shadow-2xl shadow-black/50">
          {/* Clickable Rotating Circular Logo above X Account */}
          <div className="mb-6 flex items-center gap-4">
            <button
              type="button"
              onClick={handleTriggerLogoUpload}
              title="Click to upload your own logo"
              aria-label="Upload your own logo"
              className="group relative shrink-0 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <AnimeLogo className="h-16 w-16 border-2 border-amber-500/60 transition-transform duration-500 ease-in-out group-hover:rotate-[360deg] motion-reduce:transform-none" />
            </button>
            <div className="min-w-0">
              <p className="font-display text-base font-semibold text-white">
                Nachindhaa
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                <a
                  href={X_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-amber-400 hover:underline"
                >
                  {X_HANDLE} on X
                </a>
                <span className="text-zinc-600" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleTriggerLogoUpload}
                  className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Click logo to change
                </button>
                {isCustomLogo && (
                  <>
                    <span className="text-zinc-600" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={handleResetLogo}
                      className="inline-flex items-center gap-1 text-zinc-400 hover:text-amber-300 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </>
                )}
              </div>
              {logoError && (
                <p role="alert" className="mt-1 text-xs text-red-400">
                  {logoError}
                </p>
              )}
              {logoNotice && (
                <p role="status" className="mt-1 text-xs text-emerald-400">
                  {logoNotice}
                </p>
              )}
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
            Follow {X_HANDLE} to Enter
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300 max-w-xl">
            Follow{' '}
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white underline decoration-amber-500/60 underline-offset-4 hover:text-amber-300"
            >
              {X_HANDLE}
            </a>{' '}
            on X to open the full directory of movies, anime, free games, music, live TV, sports, and apps across 16 regions. You will be taken straight inside automatically after clicking Follow.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {unlocking ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Opening directory...</span>
                </>
              ) : (
                <>
                  <span>Follow {X_HANDLE} on X</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </a>
          </div>

          {/* Category Logo Preview Strip */}
          <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CATEGORIES.map((category) => (
              <div
                key={category}
                className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-[#0E1016] px-3 py-2.5"
              >
                <CategoryIcon category={category} showBadge />
                <span className="text-xs font-medium text-zinc-200 leading-tight">
                  {category}
                </span>
              </div>
            ))}
          </div>

          {/* Live Index Summary */}
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {summary.totalUniqueSites}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Unique Sites</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {summary.categoryCount}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Categories</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {summary.regionCount}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Regions</p>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Footer with Anime Logo */}
      <footer className="relative z-10 border-t border-white/10 bg-[#0A0B0E]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <AnimeLogo className="h-5 w-5 shrink-0" />
            <span className="text-zinc-300 font-medium">Nachindhaa</span>
            <span aria-hidden="true">·</span>
            <span>Follow {X_HANDLE} on X</span>
          </div>
          <span className="font-mono-tabular">{summary.totalUniqueSites} Unique Sites</span>
        </div>
      </footer>
    </div>
  );
}
