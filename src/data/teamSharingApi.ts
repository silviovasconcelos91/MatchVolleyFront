// Team sharing between accounts. Not described in openapi-spec.json yet → raw client calls.

import { assertOk } from './apiError';
import { client } from './openapi/client.gen';
import type { TeamRole } from './teams';

export type TeamMember = {
  userId: string;
  pseudo: string;
  joinedAt: string;
  role: TeamRole;
};

type MembersEnvelope = { data?: TeamMember[] | null };

export const fetchTeamMembers = async (teamId: number): Promise<TeamMember[]> => {
  const result = await client.get({ url: '/api/v1/teams/{id}/members', path: { id: teamId } });
  assertOk(result, 'Failed to fetch team members');
  return (result.data as MembersEnvelope | undefined)?.data ?? [];
};

// The pseudo is sent as typed: some old accounts have spaces in theirs.
export const addTeamMember = async (teamId: number, pseudo: string, role: TeamRole): Promise<void> => {
  const result = await client.post({
    url: '/api/v1/teams/{id}:addMember',
    path: { id: teamId },
    body: { pseudo, role },
    headers: { 'Content-Type': 'application/json' },
  });
  assertOk(result, 'Failed to add team member');
};

export const changeMemberRole = async (teamId: number, userId: string, role: TeamRole): Promise<void> => {
  const result = await client.patch({
    url: '/api/v1/teams/{id}/members/{userId}',
    path: { id: teamId, userId },
    body: { role },
    headers: { 'Content-Type': 'application/json' },
  });
  assertOk(result, 'Failed to change member role');
};

export const removeTeamMember = async (teamId: number, userId: string): Promise<void> => {
  const result = await client.delete({
    url: '/api/v1/teams/{id}/members/{userId}',
    path: { id: teamId, userId },
  });
  assertOk(result, 'Failed to remove team member');
};

export const leaveTeam = async (teamId: number): Promise<void> => {
  const result = await client.delete({ url: '/api/v1/teams/{id}/members/me', path: { id: teamId } });
  assertOk(result, 'Failed to leave team');
};
