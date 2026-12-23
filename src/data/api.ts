import Constants from 'expo-constants';
import { tokenStore } from './tokenStore';

function resolveApiUrl(): string {
  const configured: string | undefined = Constants.expoConfig?.extra?.apiUrl;
  if (configured) return configured;

  // Clear-text HTTP is only acceptable against the local dev server.
  const hostUri: string | undefined = Constants.expoConfig?.hostUri;
  if (__DEV__ && hostUri) return `http://${hostUri.split(':')[0]}:8080`;

  return 'https://volleymatch-production.up.railway.app';
}

export const API_URL = resolveApiUrl();

type RefreshBody = { data: { accessToken: string; refreshToken: string } };

// rejected    → the backend refused the refresh token: the session is over.
// unavailable → network or server failure: the tokens may still be valid, keep them.
export type RefreshResult = 'refreshed' | 'rejected' | 'unavailable';

const REJECTED_STATUSES = new Set([400, 401, 403, 404]);
const OTHER_TAB_DELAY_MS = 500;

// 409 = refresh token unknown, expired or already used (single use).
// Web tabs share the stored tokens. When two tabs refresh at the same time only one succeeds:
// the other one gets a 409 and must pick up the tokens the first one has just stored.
async function adoptTokensFromOtherTab(usedToken: string): Promise<RefreshResult> {
  await new Promise(resolve => setTimeout(resolve, OTHER_TAB_DELAY_MS));
  // Logged out (or logged in again) while waiting.
  if (tokenStore.getTokens().refreshToken !== usedToken) return 'unavailable';
  const account = tokenStore.getAccount();
  const found = await tokenStore.restorePersisted();
  const renewed = found
    && tokenStore.getTokens().refreshToken !== usedToken
    && tokenStore.getAccount() === account;
  return renewed ? 'refreshed' : 'rejected';
}

async function requestRefresh(): Promise<RefreshResult> {
  const { refreshToken } = tokenStore.getTokens();
  if (!refreshToken) return 'rejected';
  try {
    const res = await fetch(`${API_URL}/api/v1/auth:refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (res.status === 409) return await adoptTokensFromOtherTab(refreshToken);
    if (!res.ok) return REJECTED_STATUSES.has(res.status) ? 'rejected' : 'unavailable';
    const body = await res.json() as RefreshBody;
    // Logged out (or logged in again) while the request was in flight: drop these tokens.
    if (tokenStore.getTokens().refreshToken !== refreshToken) return 'unavailable';
    await tokenStore.persistTokens(body.data.accessToken, body.data.refreshToken);
    return 'refreshed';
  } catch {
    return 'unavailable';
  }
}

let refreshPromise: Promise<RefreshResult> | null = null;

// Concurrent callers share a single refresh request.
export function refreshSession(): Promise<RefreshResult> {
  refreshPromise ??= requestRefresh().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

export async function expireSession(): Promise<void> {
  await tokenStore.clearPersisted();
  tokenStore.triggerUnauthenticated();
}
