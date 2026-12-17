import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Lock } from 'lucide-react';
import {
  CATEGORIES,
  REGIONS,
  X_FOLLOW_INTENT_URL,
  X_HANDLE,
  X_PROFILE_URL,
} from '../data/directory';
import { AnimeLogo } from './AnimeLogo';

interface FollowGateProps {
  totalUniqueSites: number;
  onUnlock: (visitorHandle: string) => void;
}

export function FollowGate({ totalUniqueSites, onUnlock }: FollowGateProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!isRedirecting) return;
    if (secondsLeft <= 0) {
      onUnlock('Follower');
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isRedirecting, secondsLeft, onUnlock]);

  const handleFollowClick = () => {
    if (!isRedirecting) {
      setIsRedirecting(true);
      setSecondsLeft(2);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex flex-col justify-between">
      {/* Minimal Gate Header */}
      <header className="border-b border-white/10 bg-[#0A0B0E]/90">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-6 py-4">
          <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
            Nachindhaa
          </span>
          <span className="hidden sm:inline-block text-xs text-zinc-400 whitespace-nowrap shrink-0">
            Movies & Shows · Anime · Manga · Live TV & Sports · Paid Services · Apps
          </span>
          <a
            href={X_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleFollowClick}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{X_HANDLE}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Centered Single-Step Follow Gate */}
      <main className="mx-auto flex w-full max-w-[760px] flex-1 items-center px-6 py-12">
        <section className="w-full rounded-2xl border border-white/10 bg-[#12141B] p-8 sm:p-10">
          {/* Circular Anime Logo above X Account */}
          <div className="mb-5 flex items-center gap-4">
            <AnimeLogo className="h-16 w-16 border-2 border-amber-500/60" />
            <div>
              <p className="font-display text-base font-semibold text-white">
                Nachindhaa
              </p>
              <p className="text-xs text-zinc-400">
                Access Granted for {X_HANDLE} Followers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Lock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>Follower-Gated Access</span>
            <span aria-hidden="true">·</span>
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="font-medium text-amber-400 hover:underline"
            >
              {X_HANDLE}
            </a>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
            Follow {X_HANDLE} on X to Enter
          </h1>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300 max-w-xl">
            Follow{' '}
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="font-medium text-white underline decoration-amber-500/60 underline-offset-4 hover:text-amber-300"
            >
              {X_HANDLE}
            </a>{' '}
            to enter the unified directory. Once you click Follow, you will be redirected straight inside the website automatically.
          </p>

          {/* Single-Action Follow CTA */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={X_FOLLOW_INTENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Follow {X_HANDLE} on X</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleFollowClick}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/12 px-4 py-3 text-sm font-medium text-zinc-200 hover:border-white/25 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {isRedirecting && (
            <div
              role="status"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                Follow opened — redirecting inside the website
                {secondsLeft > 0 ? ` (${secondsLeft}s)...` : '...'}
              </span>
            </div>
          )}

          {/* Live Index Summary */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {totalUniqueSites}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Unique Sites</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {CATEGORIES.length}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Categories</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {REGIONS.length}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">Regions</p>
            </div>
          </div>

          {/* Bottom Anime Logo & Access Granted Mark */}
          <div className="mt-7 flex items-center justify-between gap-4 border-t border-white/8 pt-5">
            <div className="flex items-center gap-3">
              <AnimeLogo className="h-8 w-8 shrink-0" />
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  Nachindhaa
                </p>
                <p className="text-xs text-zinc-400">
                  Access granted automatically after following {X_HANDLE}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Footer with Anime Favicon Logo */}
      <footer className="border-t border-white/10 bg-[#0A0B0E]">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <AnimeLogo className="h-5 w-5 shrink-0" />
            <span className="text-zinc-300 font-medium">Nachindhaa</span>
            <span aria-hidden="true">·</span>
            <span>Access Granted for Followers</span>
          </div>
          <span className="font-mono-tabular">{totalUniqueSites} Unique Sites</span>
        </div>
      </footer>
    </div>
  );
}
