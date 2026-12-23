// Players & teams administration (PlayerManagementScreen).

import {
  assignPlayers, createPlayer, createTeam, getAllPlayers, deletePlayer as sdkDeletePlayer,
  removePlayers, updatePlayer,
} from './openapi/sdk.gen';
import { assertOk } from './apiError';
import type { CreatePlayerRequest, CreateTeamRequest, PlayerDto } from './openapi/types.gen';
import type { Player } from './players';

const toPlayer = (dto: PlayerDto): Player => ({
  id:     dto.id ?? 0,
  name:   dto.name ?? '',
  numero: dto.numero ?? 0,
  roles:  dto.roles ?? [],
});

export const fetchAllPlayers = async (): Promise<Player[]> => {
  const result = await getAllPlayers();
  assertOk(result, 'Failed to fetch players');
  return (result.data?.data ?? []).map(toPlayer);
};

export type PlayerInput = Required<Pick<CreatePlayerRequest, 'name' | 'numero' | 'roles' | 'teamIds'>>;

// playerId null → creation, otherwise update.
export const savePlayer = async (playerId: number | null, body: PlayerInput): Promise<Player> => {
  const result = playerId === null
    ? await createPlayer({ body })
    : await updatePlayer({ path: { id: playerId }, body });
  assertOk(result, 'Failed to save player');
  const saved = result.data?.data;
  if (!saved) throw new Error('No data in player response');
  return toPlayer(saved);
};

export const deletePlayer = async (playerId: number): Promise<void> => {
  assertOk(await sdkDeletePlayer({ path: { id: playerId } }), 'Failed to delete player');
};

export const saveTeam = async (body: Required<CreateTeamRequest>): Promise<void> => {
  assertOk(await createTeam({ body }), 'Failed to create team');
};

export const updateTeamRoster = async (
  teamId: number,
  toAdd: number[],
  toRemove: number[],
): Promise<void> => {
  if (toAdd.length > 0) {
    assertOk(await assignPlayers({ path: { id: teamId }, body: { playerIds: toAdd } }), 'Failed to assign players');
  }
  if (toRemove.length > 0) {
    assertOk(await removePlayers({ path: { id: teamId }, body: { playerIds: toRemove } }), 'Failed to remove players');
  }
};
