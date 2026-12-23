import type { MatchState } from '../context/MatchContext';
import { ApiError, assertOk } from './apiError';
import type { Team } from './teams';
import {
  getTeamMatches as sdkGetTeamMatches,
  getPlayerSeasonStats as sdkGetPlayerSeasonStats,
} from './openapi/sdk.gen';

// ─────────────────────────────────────────────
//  Re-exports — generated types aliased to old names
// ─────────────────────────────────────────────

export type { StatsDto as MatchDetailStats } from './openapi/types.gen';
export type { PlayerSeasonStatsResponse as PlayerSeasonStats } from './openapi/types.gen';
export type { PositionStatsDto as PositionStats } from './openapi/types.gen';

// ─────────────────────────────────────────────
//  Network wrappers — maintain old call signatures
// ─────────────────────────────────────────────

import type {
  MatchDto,
  PlayerSeasonStatsResponse,
} from './openapi/types.gen';
import { client } from './openapi/client.gen';
import { newMatchId } from './matchId';
import type { MatchLiveStatsPayload } from './liveStatsPayload';
import { buildLiveStatsPayload } from './liveStatsPayload';
import type { LiveStatEvent } from './liveStats';
import type { LiveMatchAnalysis } from './liveStatsAnalysis';

// recordedBy : pseudo du compte qui a saisi le match (null : inconnu). Absent des types générés.
export type MatchSummary = MatchDto & { recordedBy?: string | null };

export const getTeamMatches = async (teamId: number): Promise<MatchSummary[]> => {
  const { data, error } = await sdkGetTeamMatches({ path: { id: teamId } });
  if (error !== undefined || data === undefined) {
    throw new Error('Failed to fetch team matches');
  }
  return data.data ?? [];
};

// Définitif, réservé au propriétaire de l'équipe.
export const deleteMatch = async (matchId: string): Promise<void> => {
  assertOk(await client.delete({ url: '/api/v1/matches/{matchId}', path: { matchId } }), 'Failed to delete match');
};

export const getPlayerSeasonStats = async (
  playerId: number,
  teamId: number,
): Promise<PlayerSeasonStatsResponse> => {
  const { data, error } = await sdkGetPlayerSeasonStats({ path: { id: playerId }, query: { teamId } });
  if (error !== undefined || data === undefined) {
    throw new Error('Failed to fetch player season stats');
  }
  const result = data.data;
  if (result === undefined) {
    throw new Error('No data in player season stats response');
  }
  return result;
};


// liveSessionId (optionnel) : le backend lie la session de diffusion au match et la passe en ENDED.
type LiveStatsSubmission = MatchLiveStatsPayload & { liveSessionId?: string };

export const sendLiveStats = async (
  matchId: string,
  payload: LiveStatsSubmission,
): Promise<void> => {
  const result = await client.post({
    url: '/api/v1/matches/{matchId}/live-stats',
    path: { matchId },
    body: payload,
    headers: { 'Content-Type': 'application/json' },
  });
  assertOk(result, 'Failed to send live stats');
};

export const getLiveMatchAnalysis = async (
  matchId: string,
): Promise<LiveMatchAnalysis> => {
  const response = await client.get({
    url: '/api/v1/matches/{matchId}/live-stats/analysis',
    path: { matchId },
  });

  if (response.response?.status === 404) {
    const err = new Error('No live stats for this match');
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  if (response.error !== undefined || response.data === undefined) {
    throw new Error('Failed to fetch live match analysis');
  }

  const body = response.data as { data: LiveMatchAnalysis };
  return body.data;
};

const eventIds = ({ sets }: Pick<MatchLiveStatsPayload, 'sets'>): string =>
  sets.flatMap(set => set.events.map(event => event.id)).sort().join();

// True when the backend already stores exactly this match: an earlier attempt succeeded but its answer was lost.
const isAlreadySaved = async (payload: MatchLiveStatsPayload): Promise<boolean> => {
  const result = await client.get({
    url: '/api/v1/matches/{matchId}/live-stats',
    path: { matchId: payload.matchId },
  });
  if (result.response?.status === 404) return false; // id used by another account
  assertOk(result, 'Failed to check the saved match');
  const saved = (result.data as { data?: MatchLiveStatsPayload }).data;
  return saved?.teamId === payload.teamId && eventIds(saved) === eventIds(payload);
};

type MatchSubmission = {
  matchState: MatchState;
  team: Team;
  liveSets: Record<number, LiveStatEvent[]>;
  liveSessionId?: string;
  onNewMatchId: (matchId: string) => void; // the next attempt must reuse it
};

// Sends the finished live-recorded match to the backend. Safe to call again after a failure.
export const submitMatch = async (
  { matchState, team, liveSets, liveSessionId, onNewMatchId }: MatchSubmission,
): Promise<void> => {
  const payload: LiveStatsSubmission = {
    ...buildLiveStatsPayload({
      matchId:  matchState.matchId,
      teamId:   team.id,
      teamName: team.name,
      // matchName est obligatoire dans MatchSetupScreen ; null impossible ici en pratique.
      title:    matchState.matchName ?? '',
      venue:    matchState.isHome ? 'home' : 'away',
    }, liveSets),
    ...(liveSessionId ? { liveSessionId } : {}),
  };

  try {
    await sendLiveStats(payload.matchId, payload);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 409) throw error;
    if (await isAlreadySaved(payload)) return;
    // Same id, other content: never drop the entries, save them as a new match.
    const matchId = newMatchId();
    onNewMatchId(matchId);
    await sendLiveStats(matchId, { ...payload, matchId });
  }
};
