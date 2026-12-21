import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Lock,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  X_FOLLOW_INTENT_URL,
  X_HANDLE,
  X_PROFILE_URL,
} from '../data/directory';
import { isTrustedOAuthOrigin } from '../lib/oauthOrigin';
import { AnimeLogo } from './AnimeLogo';

export interface AuthStatus {
  oauthConfigured: boolean;
  authenticated: boolean;
  isFollowing: boolean;
  isOwner: boolean;
  username: string | null;
  displayName: string | null;
  checkedAt: string | null;
  verifyError: string | null;
}

export interface DirectorySummary {
  totalUniqueSites: number;
  categoryCount: number;
  regionCount: number;
}

interface FollowGateProps {
  summary: DirectorySummary;
  authStatus: AuthStatus;
  onStatusRefresh: () => Promise<void>;
}

export function FollowGate({
  summary,
  authStatus,
  onStatusRefresh,
}: FollowGateProps) {
  const [connecting, setConnecting] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [waitingForReturn, setWaitingForReturn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const recheckingRef = useRef(false);
  const followOpenedRef = useRef(false);
  const lastAutoRecheckRef = useRef(0);

  const stopPolling = () => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setError(null);
        void onStatusRefresh();
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        setError(
          typeof event.data?.error === 'string'
            ? event.data.error
            : 'X verification failed. Please try again.',
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [onStatusRefresh]);

  const handleConnectX = async () => {
    setError(null);
    setNotice(null);
    setConnecting(true);

    try {
      const response = await fetch('/api/auth/url', { credentials: 'include' });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setConnecting(false);
        setError(
          data.error ||
            'Could not start X verification. Please check server configuration.',
        );
        return;
      }

      // Open X OAuth authorization URL directly (never a container route)
      const popup = window.open(data.url, 'x_oauth_popup', 'width=600,height=700');
      if (!popup) {
        setConnecting(false);
        setError(
          'Popups are blocked in your browser. Please allow popups for this site and click again.',
        );
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        setConnecting(false);
        // Re-check status in case COOP severed window.opener
        await onStatusRefresh();
      }, 500);
    } catch (err) {
      setConnecting(false);
      setError(
        err instanceof Error ? err.message : 'Unable to reach verification server.',
      );
    }
  };

  const handleRecheckFollow = useCallback(
    async (isAutoCheck = false) => {
      if (recheckingRef.current) return;
      recheckingRef.current = true;
      setError(null);
      setNotice(
        isAutoCheck
          ? `Checking X to confirm you follow ${X_HANDLE}...`
          : null,
      );
      setRechecking(true);

      try {
        const response = await fetch('/api/auth/recheck', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = (await response.json()) as {
          isFollowing?: boolean;
          verifyError?: string | null;
          error?: string;
          username?: string;
        };

        if (!response.ok) {
          setNotice(null);
          setError(data.error || 'Could not re-check follow status.');
          await onStatusRefresh();
          return;
        }

        if (data.isFollowing) {
          setWaitingForReturn(false);
          followOpenedRef.current = false;
          setNotice(
            `Verified! @${data.username} follows ${X_HANDLE}. Entering directory...`,
          );
        } else if (data.verifyError) {
          setNotice(null);
          setError(data.verifyError);
        } else {
          setNotice(null);
          setError(
            `Still not following ${X_HANDLE} on @${data.username}. Please follow on X first, then return here or click Re-check.`,
          );
        }
        await onStatusRefresh();
      } catch (err) {
        setNotice(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Network error while verifying follow status.',
        );
      } finally {
        recheckingRef.current = false;
        setRechecking(false);
      }
    },
    [onStatusRefresh],
  );

  // When a signed-in non-follower clicks Follow and returns to this tab,
  // automatically re-verify strictly against the server (never auto-unlock).
  const isDeniedSignedIn = authStatus.authenticated && !authStatus.isFollowing;

  useEffect(() => {
    if (!isDeniedSignedIn) {
      followOpenedRef.current = false;
      setWaitingForReturn(false);
      return;
    }

    const triggerReturnCheck = () => {
      if (document.visibilityState !== 'visible') return;
      if (!followOpenedRef.current) return;
      const now = Date.now();
      if (now - lastAutoRecheckRef.current < 4000) return;
      lastAutoRecheckRef.current = now;
      followOpenedRef.current = false;
      setWaitingForReturn(false);
      void handleRecheckFollow(true);
    };

    window.addEventListener('focus', triggerReturnCheck);
    document.addEventListener('visibilitychange', triggerReturnCheck);
    return () => {
      window.removeEventListener('focus', triggerReturnCheck);
      document.removeEventListener('visibilitychange', triggerReturnCheck);
    };
  }, [isDeniedSignedIn, handleRecheckFollow]);

  const handleFollowLinkClick = () => {
    if (isDeniedSignedIn) {
      followOpenedRef.current = true;
      setWaitingForReturn(true);
      setError(null);
      setNotice(
        `Follow ${X_HANDLE} on X, then switch back to this tab to verify and enter automatically.`,
      );
    }
  };

  const handleSignOut = async () => {
    setError(null);
    setNotice(null);
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      await onStatusRefresh();
    } finally {
      setSigningOut(false);
    }
  };

  const callbackUrlDisplay = `${window.location.origin}/auth/callback`;

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6] flex flex-col justify-between">
      {/* Minimal Gate Header */}
      <header className="border-b border-white/10 bg-[#0A0B0E]/90">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-8 px-6 py-4">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <AnimeLogo className="h-7 w-7" />
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              Nachindhaa
            </span>
          </div>
          <span className="hidden sm:inline-block text-xs text-zinc-400 whitespace-nowrap shrink-0">
            Movies & Shows · Anime · Manga · Live TV & Sports · Paid Services · Apps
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

      {/* Strictly Verified Follow Gate */}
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
                Strict Follow Verification for {X_HANDLE}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Lock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
            <span>
              {isDeniedSignedIn ? 'Access Denied' : 'Verified Followers Only'}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={X_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-amber-400 hover:underline"
            >
              {X_HANDLE}
            </a>
          </div>

          {!isDeniedSignedIn ? (
            <>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
                Verify You Follow {X_HANDLE} to Enter
              </h1>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300 max-w-xl">
                Directory links are locked on the server. First follow{' '}
                <a
                  href={X_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-white underline decoration-amber-500/60 underline-offset-4 hover:text-amber-300"
                >
                  {X_HANDLE}
                </a>{' '}
                on X, then verify your X account below. Visitors who do not follow{' '}
                {X_HANDLE} cannot access the site.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={X_FOLLOW_INTENT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-5 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span>Follow {X_HANDLE} on X</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleConnectX}
                  disabled={connecting || !authStatus.oauthConfigured}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {connecting ? 'Waiting for X verification...' : 'Verify with X'}
                  </span>
                </button>
              </div>

              {!authStatus.oauthConfigured && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/8 p-4 text-xs leading-relaxed text-amber-200 space-y-2"
                >
                  <p className="font-semibold text-amber-300">
                    X OAuth 2.0 setup required to unlock verification
                  </p>
                  <p className="text-zinc-300">
                    Access stays strictly locked until the server can verify followers using your X Developer app credentials. Add <span className="font-mono-tabular text-white">X_CLIENT_ID</span> and <span className="font-mono-tabular text-white">X_CLIENT_SECRET</span> in <span className="text-white font-medium">Settings &gt; Secrets</span>, and register this callback URL:
                  </p>
                  <p className="break-all rounded-md border border-white/10 bg-[#0A0B0E] px-3 py-2 font-mono-tabular text-[11px] text-amber-300">
                    {callbackUrlDisplay}
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
                Follow Required — Access Denied
              </h1>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-300 max-w-xl">
                Signed in as{' '}
                <span className="font-semibold text-white">
                  @{authStatus.username}
                </span>
                . Our server checked X and could not confirm that your account follows{' '}
                <span className="font-semibold text-amber-400">{X_HANDLE}</span>.
                Follow the account on X and click re-check below.
              </p>

              {authStatus.verifyError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <span>{authStatus.verifyError}</span>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={X_FOLLOW_INTENT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleFollowLinkClick}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span>
                    {waitingForReturn ? `Waiting for Follow...` : `Follow ${X_HANDLE} on X`}
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => void handleRecheckFollow(false)}
                  disabled={rechecking}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${rechecking ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>
                    {rechecking ? 'Checking X...' : 'Re-check Follow Status'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-4 py-3 text-sm font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300"
            >
              {notice}
            </div>
          )}

          {/* Live Index Summary (Counts Only — Zero URLs Exposed) */}
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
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

          <p className="mt-6 border-t border-white/8 pt-4 text-xs text-zinc-500">
            Access is verified exclusively on the server through X OAuth 2.0. Editing browser storage or closing the follow tab cannot bypass this gate.
          </p>
        </section>
      </main>

      {/* Bottom Footer with Anime Logo */}
      <footer className="border-t border-white/10 bg-[#0A0B0E]">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <AnimeLogo className="h-5 w-5 shrink-0" />
            <span className="text-zinc-300 font-medium">Nachindhaa</span>
            <span aria-hidden="true">·</span>
            <span>Protected by Server-Verified X Follow Gate</span>
          </div>
          <span className="font-mono-tabular">{summary.totalUniqueSites} Unique Sites</span>
        </div>
      </footer>
    </div>
  );
}
