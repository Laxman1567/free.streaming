const X_API_BASE = 'https://api.x.com/2';
const MAX_FOLLOWING_PAGES = 5; // Up to 5,000 followed accounts checked per verification
const REQUEST_TIMEOUT_MS = 10_000;

interface XUser {
  id: string;
  username: string;
  name?: string;
}

interface XUsersResponse {
  data?: XUser;
  errors?: Array<{ detail?: string; title?: string }>;
}

interface XFollowingResponse {
  data?: XUser[];
  meta?: {
    next_token?: string;
    result_count?: number;
  };
  errors?: Array<{ detail?: string; title?: string }>;
}

export interface FollowVerificationResult {
  userId: string;
  username: string;
  displayName: string;
  isOwner: boolean;
  isFollowing: boolean;
  verifyError?: string;
}

const targetIdCache = (globalThis as typeof globalThis & {
  __xTargetUserIdCache?: { username: string; id: string };
});

async function xApiGet<T>(url: string, accessToken: string): Promise<{ ok: boolean; status: number; data: T | null; errorText?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const resp = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    const text = await resp.text();
    let parsed: T | null = null;
    try {
      parsed = JSON.parse(text) as T;
    } catch {
      parsed = null;
    }
    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        data: parsed,
        errorText: text.slice(0, 200),
      };
    }
    return { ok: true, status: resp.status, data: parsed };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      errorText: err instanceof Error ? err.message : 'Network error',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveTargetUserId(
  accessToken: string,
  targetUsername: string,
): Promise<string | null> {
  const envId = process.env['X_TARGET_USER_ID']?.trim();
  if (envId) return envId;

  const normalized = targetUsername.toLowerCase();
  if (targetIdCache.__xTargetUserIdCache?.username === normalized) {
    return targetIdCache.__xTargetUserIdCache.id;
  }

  const lookup = await xApiGet<XUsersResponse>(
    `${X_API_BASE}/users/by/username/${encodeURIComponent(targetUsername)}`,
    accessToken,
  );
  if (lookup.ok && lookup.data?.data?.id) {
    targetIdCache.__xTargetUserIdCache = {
      username: normalized,
      id: lookup.data.data.id,
    };
    return lookup.data.data.id;
  }
  return null;
}

/**
 * Strictly verifies via X API v2 that the authenticated user follows targetUsername.
 * Fails closed: returns isFollowing: false on any error or missing scope.
 */
export async function verifyUserFollowsTarget(
  accessToken: string,
  targetUsername: string,
): Promise<FollowVerificationResult> {
  const meResp = await xApiGet<XUsersResponse>(
    `${X_API_BASE}/users/me?user.fields=username,name`,
    accessToken,
  );

  if (!meResp.ok || !meResp.data?.data?.id || !meResp.data?.data?.username) {
    throw new Error(
      meResp.status === 401
        ? 'Your X session expired. Please sign in with X again.'
        : 'Could not read your X profile to verify follow status.',
    );
  }

  const me = meResp.data.data;
  const targetNormalized = targetUsername.replace(/^@/, '').toLowerCase();

  // Site owner always has access
  if (me.username.toLowerCase() === targetNormalized) {
    return {
      userId: me.id,
      username: me.username,
      displayName: me.name || me.username,
      isOwner: true,
      isFollowing: true,
    };
  }

  const targetId = await resolveTargetUserId(accessToken, targetUsername.replace(/^@/, ''));
  let paginationToken: string | undefined;

  for (let page = 0; page < MAX_FOLLOWING_PAGES; page += 1) {
    const params = new URLSearchParams({
      max_results: '1000',
      'user.fields': 'username',
    });
    if (paginationToken) {
      params.set('pagination_token', paginationToken);
    }

    const followingResp = await xApiGet<XFollowingResponse>(
      `${X_API_BASE}/users/${encodeURIComponent(me.id)}/following?${params.toString()}`,
      accessToken,
    );

    if (!followingResp.ok || !followingResp.data) {
      const errorMessage =
        followingResp.status === 403
          ? 'X API rejected the follow check (missing follows.read permission or X API tier limit).'
          : followingResp.status === 429
            ? 'X API rate limit reached while checking follow status. Please wait a minute and try again.'
            : 'Unable to verify follow status with X right now. Access remains locked.';
      return {
        userId: me.id,
        username: me.username,
        displayName: me.name || me.username,
        isOwner: false,
        isFollowing: false,
        verifyError: errorMessage,
      };
    }

    const list = followingResp.data.data || [];
    for (const account of list) {
      if (
        (targetId && account.id === targetId) ||
        account.username?.toLowerCase() === targetNormalized
      ) {
        return {
          userId: me.id,
          username: me.username,
          displayName: me.name || me.username,
          isOwner: false,
          isFollowing: true,
        };
      }
    }

    const nextToken = followingResp.data.meta?.next_token;
    if (!nextToken || list.length === 0) {
      break;
    }
    paginationToken = nextToken;
  }

  return {
    userId: me.id,
    username: me.username,
    displayName: me.name || me.username,
    isOwner: false,
    isFollowing: false,
  };
}
