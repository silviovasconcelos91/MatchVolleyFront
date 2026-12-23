import type { TeamDto } from './openapi/types.gen';
import { getAllTeams } from './openapi/sdk.gen';

// Re-export TeamDto under the legacy name so callers keep working unchanged.
// We widen optional fields back to required to preserve the existing contract.
// Role of a member in a shared team: records its matches, or only reads it.
export type TeamRole = 'RECORDER' | 'VIEWER';
export type TeamAccess = 'OWNER' | TeamRole;

export type Team = {
  id: number;
  name: string;
  city: string;
  logoColor: string;
  players: Array<{
    id: number;
    name: string;
    roles: Array<'R4' | 'Central' | 'Passeur' | 'Pointu' | 'Libero'>;
    numero: number;
  }>;
  access?: TeamAccess; // absent: API without team sharing, or match cached before it
};

// Team of another account: its roster, members and match deletion belong to the owner.
// An access level this version does not know is treated the same way, never as the owner's.
export const isSharedTeam = (team: Team): boolean => team.access !== undefined && team.access !== 'OWNER';

// An unknown access level does not allow it either.
export const canRecordMatches = (team: Team): boolean =>
  !isSharedTeam(team) || team.access === 'RECORDER';

// False with an API that has no team sharing: members and match deletion do not exist there.
export const canManageSharing = (team: Team): boolean => team.access === 'OWNER';

// Not in the generated types yet.
type SharedTeamDto = TeamDto & { access?: TeamAccess };

// Thin wrapper that keeps the Promise<Team[]> contract expected by all callers
// (TeamContext, StatsTeamSelectionScreen, etc.).
// getAllTeams() returns { data, error } — we unwrap it here.
export async function fetchTeams(): Promise<Team[]> {
  const { data, error } = await getAllTeams();
  if (error || !data) throw new Error('Failed to fetch teams');

  return (data.data ?? []).map((dto: SharedTeamDto): Team => ({
    id: dto.id ?? 0,
    name: dto.name ?? '',
    city: dto.city ?? '',
    logoColor: dto.logoColor ?? '',
    players: (dto.players ?? []).map(p => ({
      id: p.id ?? 0,
      name: p.name ?? '',
      roles: p.roles ?? [],
      numero: p.numero ?? 0,
    })),
    access: dto.access,
  }));
}
