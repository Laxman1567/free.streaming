import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  ACCESS_MODELS,
  CATEGORIES,
  REGIONS,
  X_HANDLE,
  X_PROFILE_URL,
  X_TARGET_USERNAME,
  deduplicateSites,
  getDirectorySites,
  getDirectorySummary,
  isSafeHttpUrl,
  normalizeUrlKey,
  resetDirectorySites,
  setDirectorySites,
} from './server/directoryData.ts';
import type {
  AccessModel,
  CategoryId,
  DirectorySite,
  RegionId,
} from './server/directoryData.ts';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  deleteSession,
  getRedirectUri,
  getSession,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveSession,
} from './server/oauthHelpers.ts';
import type { SessionEntry } from './server/oauthHelpers.ts';
import { verifyUserFollowsTarget } from './server/xFollowVerifier.ts';

const X_AUTHORIZE_URL = 'https://x.com/i/oauth2/authorize';
const X_TOKEN_URL = 'https://api.x.com/2/oauth2/token';
const X_SCOPE = 'tweet.read users.read follows.read';
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true, // Required for SameSite=None
  sameSite: 'none' as const, // Required inside the AI Studio cross-origin iframe
  path: '/',
};

const STATE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

interface AuthedRequest extends Request {
  xSession?: SessionEntry;
  xSessionId?: string;
}

function isOAuthConfigured(): boolean {
  return Boolean(process.env['X_CLIENT_ID']?.trim());
}

function requireCsrfOrigin(req: Request, res: Response, next: NextFunction): void {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  next();
}

function requireVerifiedFollower(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  if (!session) {
    res.status(401).json({
      error: `Authentication required. Sign in with X and follow ${X_HANDLE} to access this directory.`,
    });
    return;
  }
  if (!session.isFollowing) {
    res.status(403).json({
      error:
        session.verifyError ||
        `Access denied. Your X account (@${session.username}) does not follow ${X_HANDLE}.`,
      username: session.username,
    });
    return;
  }
  req.xSession = session;
  req.xSessionId = sid;
  next();
}

function requireOwner(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  requireVerifiedFollower(req, res, () => {
    if (!req.xSession?.isOwner) {
      res.status(403).json({
        error: `Only ${X_HANDLE} can modify directory links.`,
      });
      return;
    }
    next();
  });
}

function sanitizeIncomingSite(
  raw: unknown,
  forcedId?: string,
): { site?: DirectorySite; error?: string } {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Invalid site payload.' };
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj['name'] === 'string' ? obj['name'].trim().slice(0, 120) : '';
  const rawUrl = typeof obj['url'] === 'string' ? obj['url'].trim() : '';
  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const category = obj['category'] as CategoryId;
  const region = obj['region'] as RegionId;
  const access = (obj['access'] || 'Free') as AccessModel;
  const language =
    typeof obj['language'] === 'string' ? obj['language'].trim().slice(0, 80) : region;
  const description =
    typeof obj['description'] === 'string'
      ? obj['description'].trim().slice(0, 280)
      : `${category} · ${region}`;

  if (!name) return { error: 'Site name is required.' };
  if (!isSafeHttpUrl(normalizedUrl)) {
    return { error: 'A valid http:// or https:// URL is required.' };
  }
  if (!CATEGORIES.includes(category)) {
    return { error: 'Invalid category.' };
  }
  if (!REGIONS.includes(region)) {
    return { error: 'Invalid region.' };
  }
  if (!ACCESS_MODELS.includes(access)) {
    return { error: 'Invalid access model.' };
  }

  const regionsRaw = Array.isArray(obj['regions']) ? obj['regions'] : [region];
  const validRegions = Array.from(
    new Set(
      regionsRaw.filter((r): r is RegionId => REGIONS.includes(r as RegionId)),
    ),
  );
  if (!validRegions.includes(region)) {
    validRegions.unshift(region);
  }

  const id =
    forcedId ||
    (typeof obj['id'] === 'string' && obj['id'].trim()
      ? obj['id'].trim().slice(0, 80)
      : `custom-${crypto.randomBytes(6).toString('hex')}`);

  return {
    site: {
      id,
      name,
      url: normalizedUrl,
      category,
      region,
      regions: validRegions,
      access,
      language: language || region,
      description: description || `${category} · ${region}`,
    },
  };
}

const app = express();
// CRITICAL: Nginx terminates TLS upstream and forwards X-Forwarded-Proto: https.
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));
app.use(cookieParser());

// Prevent caching of auth and protected API endpoints
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Public non-sensitive directory counts (zero website URLs or names exposed)
app.get('/api/directory/summary', (_req, res) => {
  res.json({
    ...getDirectorySummary(),
    targetHandle: X_HANDLE,
    targetUrl: X_PROFILE_URL,
    oauthConfigured: isOAuthConfigured(),
  });
});

// 1. Return X OAuth 2.0 + PKCE authorization URL with browser-bound state nonce cookie
app.get('/api/auth/url', (_req, res) => {
  const clientId = process.env['X_CLIENT_ID']?.trim();
  if (!clientId) {
    res.status(500).json({
      error:
        'X_CLIENT_ID is not configured in Settings > Secrets. Strict X follow verification requires an X OAuth 2.0 app.',
    });
    return;
  }

  const { state, nonce, codeChallenge } = createOAuthState();
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_OPTIONS,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: getRedirectUri('/auth/callback'),
    scope: X_SCOPE,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  res.json({ url: `${X_AUTHORIZE_URL}?${params.toString()}` });
});

// 2. OAuth callback handler — register both with and without trailing slash
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_OPTIONS);

  if (error || !code) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'X authorization was cancelled.'));
    return;
  }

  const stateCheck = consumeOAuthState(state, stateNonce);
  if (!stateCheck.valid) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Invalid or expired OAuth state. Please try again.'));
    return;
  }

  const clientId = process.env['X_CLIENT_ID']?.trim();
  const clientSecret = process.env['X_CLIENT_SECRET']?.trim();
  if (!clientId) {
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'X OAuth credentials are not configured on the server.'));
    return;
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    };

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: getRedirectUri('/auth/callback'),
      code_verifier: stateCheck.codeVerifier,
    });

    if (clientSecret) {
      const basic = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64');
      headers['Authorization'] = `Basic ${basic}`;
    } else {
      body.set('client_id', clientId);
    }

    const tokenResp = await fetch(X_TOKEN_URL, {
      method: 'POST',
      headers,
      body,
    });

    const rawText = await tokenResp.text();
    let tokenData: { access_token?: string; error?: string; error_description?: string } = {};
    try {
      tokenData = JSON.parse(rawText) as typeof tokenData;
    } catch {
      throw new Error('Non-JSON response from X token endpoint.');
    }

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Token exchange failed');
    }

    const verification = await verifyUserFollowsTarget(
      tokenData.access_token,
      X_TARGET_USERNAME,
    );

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSession(sessionId, {
      accessToken: tokenData.access_token,
      userId: verification.userId,
      username: verification.username,
      displayName: verification.displayName,
      isOwner: verification.isOwner,
      isFollowing: verification.isFollowing,
      checkedAt: new Date().toISOString(),
      verifyError: verification.verifyError,
    });

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: SESSION_MAX_AGE_MS,
    });

    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('X OAuth callback error:', err instanceof Error ? err.message : err);
    // Avoid 502/503/504: AI Studio's Nginx proxy intercepts them with warmup.html.
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Failed to verify your X account. Please try again.'));
  }
});

// 3. Current authentication & follow-verification status (never returns tokens)
app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  if (!session) {
    res.json({
      oauthConfigured: isOAuthConfigured(),
      authenticated: false,
      isFollowing: false,
      isOwner: false,
      username: null,
      displayName: null,
      checkedAt: null,
      verifyError: null,
    });
    return;
  }

  res.json({
    oauthConfigured: isOAuthConfigured(),
    authenticated: true,
    isFollowing: session.isFollowing,
    isOwner: session.isOwner,
    username: session.username,
    displayName: session.displayName,
    checkedAt: session.checkedAt,
    verifyError: session.verifyError || null,
  });
});

// 4. Re-verify follow status against X API v2 using the server-side access token
app.post('/api/auth/recheck', requireCsrfOrigin, async (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  if (!sid || !session) {
    res.status(401).json({ error: 'Please sign in with X first.' });
    return;
  }

  try {
    const verification = await verifyUserFollowsTarget(
      session.accessToken,
      X_TARGET_USERNAME,
    );

    saveSession(sid, {
      accessToken: session.accessToken,
      userId: verification.userId,
      username: verification.username,
      displayName: verification.displayName,
      isOwner: verification.isOwner,
      isFollowing: verification.isFollowing,
      checkedAt: new Date().toISOString(),
      verifyError: verification.verifyError,
    });

    res.json({
      authenticated: true,
      isFollowing: verification.isFollowing,
      isOwner: verification.isOwner,
      username: verification.username,
      displayName: verification.displayName,
      checkedAt: new Date().toISOString(),
      verifyError: verification.verifyError || null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Follow verification failed.';
    if (message.toLowerCase().includes('expired')) {
      deleteSession(sid);
      res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
      res.status(401).json({ error: message });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// 5. Logout — CSRF-protected mutation
app.post('/api/auth/logout', requireCsrfOrigin, (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

// 6. Strictly protected directory read route (401 unauthenticated, 403 non-follower)
app.get('/api/directory', requireVerifiedFollower, (_req, res) => {
  res.json({ sites: getDirectorySites() });
});

// 7. Owner-only directory mutations (verified @_Nachindhaa + CSRF Origin)
app.post('/api/directory', requireCsrfOrigin, requireOwner, (req, res) => {
  const { site, error } = sanitizeIncomingSite(req.body);
  if (!site || error) {
    res.status(400).json({ error: error || 'Invalid site data.' });
    return;
  }

  const current = getDirectorySites();
  const key = normalizeUrlKey(site.url);
  if (current.some((s) => normalizeUrlKey(s.url) === key)) {
    res.status(409).json({ error: 'A website with this URL already exists.' });
    return;
  }

  const updated = setDirectorySites([site, ...current]);
  res.status(201).json({ site, sites: updated });
});

app.put('/api/directory/:id', requireCsrfOrigin, requireOwner, (req, res) => {
  const targetId = String(req.params['id'] || '').trim();
  const current = getDirectorySites();
  if (!current.some((s) => s.id === targetId)) {
    res.status(404).json({ error: 'Site not found.' });
    return;
  }

  const { site, error } = sanitizeIncomingSite(req.body, targetId);
  if (!site || error) {
    res.status(400).json({ error: error || 'Invalid site data.' });
    return;
  }

  const key = normalizeUrlKey(site.url);
  if (current.some((s) => s.id !== targetId && normalizeUrlKey(s.url) === key)) {
    res.status(409).json({ error: 'Another website already uses this URL.' });
    return;
  }

  const updated = setDirectorySites(
    current.map((s) => (s.id === targetId ? site : s)),
  );
  res.json({ site, sites: updated });
});

app.delete('/api/directory/:id', requireCsrfOrigin, requireOwner, (req, res) => {
  const targetId = String(req.params['id'] || '').trim();
  const current = getDirectorySites();
  const next = current.filter((s) => s.id !== targetId);
  if (next.length === current.length) {
    res.status(404).json({ error: 'Site not found.' });
    return;
  }
  const updated = setDirectorySites(next);
  res.json({ sites: updated });
});

app.post('/api/directory/bulk', requireCsrfOrigin, requireOwner, (req, res) => {
  const incoming = Array.isArray(req.body?.sites) ? req.body.sites : null;
  if (!incoming || incoming.length === 0 || incoming.length > 500) {
    res.status(400).json({ error: 'Provide between 1 and 500 sites to import.' });
    return;
  }

  const current = getDirectorySites();
  const existingKeys = new Set(current.map((s) => normalizeUrlKey(s.url)));
  const added: DirectorySite[] = [];

  for (const raw of incoming) {
    const { site } = sanitizeIncomingSite(raw);
    if (!site) continue;
    const key = normalizeUrlKey(site.url);
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      added.push(site);
    }
  }

  const updated =
    added.length > 0 ? setDirectorySites(deduplicateSites([...added, ...current])) : current;
  res.json({ addedCount: added.length, sites: updated });
});

app.post('/api/directory/reset', requireCsrfOrigin, requireOwner, (_req, res) => {
  const updated = resetDirectorySites();
  res.json({ sites: updated });
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    // Regex catch-all works on both Express 4 and Express 5
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
