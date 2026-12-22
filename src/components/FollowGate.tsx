import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { CATEGORIES, X_HANDLE, X_PROFILE_URL } from '../data/directory';
import { AnimeLogo } from './AnimeLogo';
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
  const timerRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);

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

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex flex-col justify-between">
      {/* Minimal Header */}
      <header className="border-b border-white/10 bg-[#0A0B0E]/90">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-6 py-4">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <AnimeLogo className="h-7 w-7" />
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              Nachindhaa
            </span>
          </div>
          <span className="hidden sm:inline-block text-xs text-zinc-400 whitespace-nowrap shrink-0">
            Movies &amp; Shows · Anime · Manga · Live TV &amp; Sports · Paid Services · Apps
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
      <main className="mx-auto flex w-full max-w-[680px] flex-1 items-center px-6 py-12">
        <section className="w-full rounded-2xl border border-white/10 bg-[#12141B] p-8 sm:p-10">
          {/* Circular Anime Logo above X Account */}
          <div className="mb-6 flex items-center gap-4">
            <AnimeLogo className="h-16 w-16 border-2 border-amber-500/60" />
            <div>
              <p className="font-display text-base font-semibold text-white">
                Nachindhaa
              </p>
              <a
                href={X_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-amber-400 hover:underline"
              >
                {X_HANDLE} on X
              </a>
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
            on X to open the full directory of movies, anime, manga, live TV, sports, and apps across 16 regions. You will be taken straight inside automatically after clicking Follow.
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
      <footer className="border-t border-white/10 bg-[#0A0B0E]">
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
