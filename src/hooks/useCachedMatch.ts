import { useCallback, useEffect, useState } from 'react';
import { endLiveSession } from '../data/liveSessionApi';
import { clearCachedMatch, loadCachedMatch } from '../data/matchCache';
import type { CachedMatch } from '../data/matchCache';
import { tokenStore } from '../data/tokenStore';

type Result = {
  cached: CachedMatch | null;
  loading: boolean;
  discard: () => void;
};

// Match interrompu, à proposer sur l'écran d'accueil.
export function useCachedMatch(): Result {
  const [cached, setCached] = useState<CachedMatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void loadCachedMatch(tokenStore.getAccount()).then(found => {
      if (cancelled) return;
      setCached(found);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const discard = useCallback(() => {
    const sessionId = cached?.broadcast?.session.sessionId;
    // Sans réseau la diffusion expire d'elle-même côté backend.
    if (sessionId) endLiveSession(sessionId).catch(() => undefined);
    clearCachedMatch().catch(() => undefined);
    setCached(null);
  }, [cached]);

  return { cached, loading, discard };
}
