import { secureStorage } from './secureStorage';

const ACCESS_KEY  = 'MATCH_ACCESS_TOKEN';
const REFRESH_KEY = 'MATCH_REFRESH_TOKEN';

let _accessToken: string | null = null;
let _refreshToken: string | null = null;
let _onUnauthenticated: (() => void) | null = null;

export const tokenStore = {
  getTokens: (): { accessToken: string | null; refreshToken: string | null } => ({
    accessToken: _accessToken,
    refreshToken: _refreshToken,
  }),
  // Set in-memory tokens and persist them.
  persistTokens: async (access: string, refresh: string): Promise<void> => {
    _accessToken = access;
    _refreshToken = refresh;
    await Promise.all([
      secureStorage.setItem(ACCESS_KEY, access),
      secureStorage.setItem(REFRESH_KEY, refresh),
    ]);
  },
  // Load persisted tokens into memory. Returns false when there is no stored session.
  restorePersisted: async (): Promise<boolean> => {
    const [accessToken, refreshToken] = await Promise.all([
      secureStorage.getItem(ACCESS_KEY),
      secureStorage.getItem(REFRESH_KEY),
    ]);
    if (!accessToken || !refreshToken) return false;
    _accessToken = accessToken;
    _refreshToken = refreshToken;
    return true;
  },
  // Clear in-memory tokens and remove them from storage.
  clearPersisted: async (): Promise<void> => {
    _accessToken = null;
    _refreshToken = null;
    await Promise.all([
      secureStorage.deleteItem(ACCESS_KEY),
      secureStorage.deleteItem(REFRESH_KEY),
    ]);
  },
  setOnUnauthenticated: (cb: () => void): void => {
    _onUnauthenticated = cb;
  },
  triggerUnauthenticated: (): void => {
    _onUnauthenticated?.();
  },
};
