// ─────────────────────────────────────────────
//  CACHE LOCAL DU MATCH EN COURS
//
//  Un seul match, conservé sur l'appareil pour survivre à la fermeture de l'app.
//  Effacé quand le match est envoyé, réinitialisé ou abandonné.
// ─────────────────────────────────────────────

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Broadcast } from '../context/LiveBroadcastContext';
import type { LiveStatsState } from '../context/LiveStatsContext';
import type { MatchState } from '../context/matchReducer';
import type { Team } from './teams';

const CACHE_KEY = 'MATCH_IN_PROGRESS';
const CACHE_VERSION = 1; // à incrémenter si un ancien cache devient illisible

export type CachedMatch = {
  account:   string | null; // compte qui a saisi le match (null = inconnu)
  team:      Team;
  match:     MatchState;
  live:      LiveStatsState;
  broadcast: Broadcast | null;
};

type StoredMatch = CachedMatch & { version: number };

// L'historique annuler / rétablir des boards est lourd : seul le dessin actuel est gardé.
const withoutBoardHistory = (match: MatchState): MatchState => ({
  ...match,
  coachBoards: match.coachBoards.map(b => (b ? { past: [], present: b.present, future: [] } : null)),
});

// Écritures en série : une sauvegarde lente ne peut pas passer après un effacement.
// Seul le dernier état demandé est écrit.
type Write = { match: CachedMatch | null };
let pending: Write | null = null;
let running: Promise<void> | null = null;

async function drain(): Promise<void> {
  while (pending) {
    const { match } = pending;
    pending = null;
    if (match) {
      const stored: StoredMatch = { ...match, match: withoutBoardHistory(match.match), version: CACHE_VERSION };
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(stored));
    } else {
      await AsyncStorage.removeItem(CACHE_KEY);
    }
  }
}

function enqueue(write: Write): Promise<void> {
  pending = write;
  if (!running) {
    const run = async (): Promise<void> => {
      try {
        await drain();
      } catch (error) {
        // Une demande arrivée pendant l'échec ne doit pas rester en attente.
        if (!pending) throw error;
        await drain();
      }
    };
    running = run().finally(() => { running = null; });
  }
  return running;
}

export const saveCachedMatch = (match: CachedMatch): Promise<void> => enqueue({ match });

export const clearCachedMatch = (): Promise<void> => enqueue({ match: null });

const isStoredMatch = (value: unknown): value is StoredMatch => {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<StoredMatch>;
  return v.version === CACHE_VERSION
    && typeof v.team?.id === 'number'
    && typeof v.match?.matchName === 'string'
    && Array.isArray(v.match.matchPlayers)
    && typeof v.live?.currentSet === 'number'
    && typeof v.live.sets === 'object' && v.live.sets !== null;
};

// null si rien en cache, cache illisible, ou match saisi par un autre compte.
export async function loadCachedMatch(account: string | null): Promise<CachedMatch | null> {
  try {
    await running?.catch(() => undefined);
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const stored: unknown = JSON.parse(raw);
    if (!isStoredMatch(stored)) return null;
    if (stored.account !== null && stored.account !== account) return null;
    return stored;
  } catch {
    return null;
  }
}
