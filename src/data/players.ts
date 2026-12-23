export type PlayerRole = 'R4' | 'Central' | 'Passeur' | 'Pointu' | 'Libero';

export const PLAYER_ROLES: PlayerRole[] = ['R4', 'Central', 'Passeur', 'Pointu', 'Libero'];

export type Player = {
  id: number;
  name: string;
  numero: number;
  roles?: PlayerRole[];
}

export type ActionKey = 'pt' | 'atk' | 'block' | 'ace' | 'atk_out' | 'srv_out' | 'recv' | 'fault';

// Poste 1 = arrière droit (service), 2 = avant droit, 3 = avant centre,
// 4 = avant gauche, 5 = arrière gauche, 6 = arrière centre
export const BACK_ROW_POSITIONS = new Set([1, 5, 6]);
