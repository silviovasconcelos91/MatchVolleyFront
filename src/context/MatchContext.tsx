import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { BACK_ROW_POSITIONS } from '../data/players';
import type { Player, ActionKey, PlayerRole } from '../data/players';
import { FORMAT_CONFIG } from '../data/matchFormat';
import type { MatchFormat } from '../data/matchFormat';
import { boardReducer, initHistory } from '../screens/CoachBoardScreen/boardReducer';
import type { BoardHistory } from '../screens/CoachBoardScreen/boardReducer';
import type { BoardContent } from '../screens/CoachBoardScreen/CoachBoardScreen.types';

const ACTION_TYPES = {
  // Configuration du match
  SETUP_MATCH:        'SETUP_MATCH',        // définir nom et lieu du match
  CLEAR_MATCH_SETUP:  'CLEAR_MATCH_SETUP',  // effacer le nom/lieu (retour arrière)

  // Roster
  VALIDATE_ROSTER:    'VALIDATE_ROSTER',    // valider la composition d'équipe (sélection)
  ASSIGN_SET_ROLES:   'ASSIGN_SET_ROLES',   // assigner positions et rôles avant chaque set
  RESET_ROSTER:       'RESET_ROSTER',       // réinitialiser la sélection

  // Score et actions joueur
  PLAYER_ACTION:      'PLAYER_ACTION',      // action attribuée à un joueur
  OPP_SCORE:          'OPP_SCORE',          // +1 adversaire (bouton manuel)
  OPP_FAULT:          'OPP_FAULT',          // faute adverse → +1 mon équipe
  UNDO:               'UNDO',               // annuler la dernière action

  // Terrain
  ROTATE:             'ROTATE',             // effectuer une rotation
  LIBERO_SWAP:        'LIBERO_SWAP',        // faire entrer/sortir le libero
  TOGGLE_AUTO_ROTATE: 'TOGGLE_AUTO_ROTATE', // activer/désactiver la rotation auto au side-out

  // Substitution
  CONFIRM_SUB:        'CONFIRM_SUB',        // confirmer un remplacement

  // Set
  CLOSE_SET_BANNER:   'CLOSE_SET_BANNER',   // démarrer le set suivant
  FORCE_END_SET:      'FORCE_END_SET',      // terminer le set manuellement (tournoi temps)

  // Réinitialisation complète (changement d'équipe)
  RESET_MATCH:        'RESET_MATCH',        // remettre tout l'état à zéro

  // Malus
  APPLY_MALUS:        'APPLY_MALUS',        // pénalité de points sur une équipe
  REVERT_MALUS:       'REVERT_MALUS',       // annulation d'un malus (undo depuis l'onglet live)

  // Board entraîneur (5 boards locaux, conservés jusqu'à la fin du match)
  BOARD_COMMIT:       'BOARD_COMMIT',       // nouveau contenu du board actif
  BOARD_UNDO:         'BOARD_UNDO',         // annuler sur le board actif
  BOARD_REDO:         'BOARD_REDO',         // rétablir sur le board actif
  BOARD_SELECT:       'BOARD_SELECT',       // changer de board actif

  // Bloc-notes du match (local, vidé à la fin du match)
  SET_NOTES:          'SET_NOTES',          // remplace le texte des notes
} as const;

// Nombre de boards entraîneur comparables (onglets 1 → N).
export const COACH_BOARD_COUNT = 5;

// true → +1 mon équipe (point) / false → +1 adversaire (faute)
const ACTION_IS_MINE: Record<ActionKey, boolean> = {
  pt: true, atk: true, block: true, ace: true,
  atk_out: false, srv_out: false, recv: false, fault: false,
};

export type MatchPlayer = {
  id: number;
  name: string;
  tacticalRole: string;  // rôle tactique pour ce set (R4, Central, Passeur, Pointu, Libero)
  numero: number;
  onCourt: boolean;
  pos: number | null;
  roles: PlayerRole[];   // rôles du profil joueur (depuis l'API)
};

type TrajectoryPoint = {
  x: number;
  y: number;
};

type SubEntry = {
  outName: string;
  inName: string;
  score: string;
};

type SetWinner = 'me' | 'opp' | null;

type LiberoSwapInfo = { liberoId: number; centralId: number; liberoPos: number };

// Point annulable du set en cours (UNDO).
type HistoryEntry = { mine: boolean; rotated?: true; liberoAutoSwapped?: LiberoSwapInfo };

// history est vidé entre les sets ; matchHistory accumule tout le match (graphe des sets passés).
export type MatchHistoryEvent = {
  index: number;
  setNum: number;
  scoreAfter: { my: number; opp: number };
};

type SetResult = {
  setNum: number;
  myScore: number;
  oppScore: number;
  winner: 'me' | 'opp' | null; // null si le set était en cours à la fin du match
};

export type MatchState = {
  matchName: string | null;   // nom du match (ex: "VSL vs Grenoble")
  isHome: boolean | null;     // true = domicile, false = extérieur
  format: MatchFormat;        // 6x6 ou 4x4 (4x4 = placement fixe, sans rotation ni libéro)
  rosterValidated: boolean;   // true quand l'équipe a été sélectionnée
  setSetupPending: boolean;   // true quand rôles/positions doivent être configurés avant le set
  matchPlayers: MatchPlayer[];
  originalStarterIds: number[];      // IDs des 6 titulaires terrain (hors libero), fixés à la validation
  availableLiberoIds: number[];      // IDs des liberos désignés au roster (max 2, jamais modifié)
  originalLiberoId: number | null;  // ID du libero principal (1er sélectionné au roster)
  liberoId: number | null;          // ID du libero actif pour le set en cours (null = désactivé)
  liberoReplacements: Record<number, number>; // liberoId → replacedPlayerId (présent = libero sur terrain)
  opponentServing: boolean;                   // true = adversaire au service
  autoRotateEnabled: boolean;                 // true = rotation auto au side-out (sinon 100% manuelle)
  myScore: number;
  oppScore: number;
  mySets: number;
  oppSets: number;
  setNum: number;
  setBannerVisible: boolean;
  setWinner: SetWinner;
  history: HistoryEntry[];
  trajectory: TrajectoryPoint[];
  subHistory: SubEntry[];
  // outId → inId : joueur sorti → joueur qui l'a remplacé (reset à chaque set)
  substitutionPairs: Record<number, number>;
  matchHistory: MatchHistoryEvent[]; // historique complet inter-sets (jamais vidé)
  setResults: SetResult[];           // résultats des sets terminés
  lastSetStartPositionMap: Record<number, number>; // positionMap du dernier SetSetupScreen confirmé
  // Boards entraîneur : null = jamais modifié (affiché avec les positions live).
  // Purement local, jamais envoyé au backend ; vidé au RESET_MATCH.
  coachBoards: (BoardHistory | null)[];
  activeCoachBoard: number;
  // Bloc-notes libre (joueurs faibles, remarques…). Local, jamais envoyé ; vidé au RESET_MATCH.
  notes: string;
};

type ValidateRosterPayload = {
  starterIds: number[];
  benchIds: number[];
  liberoIds: number[];
  allPlayers: Player[];
};

type AssignSetRolesPayload = {
  positionMap: Record<number, number>;   // pos (1-6) → playerId
  tacticalRoles: Record<number, string>; // playerId → rôle tactique
  liberoActive: boolean;                 // false = libero joue comme joueur normal ce set
  newLiberoId?: number | null;           // désigner un libero si aucun n'était au roster
  opponentServesFirst: boolean;          // true = adversaire sert en premier ce set
};

type BoardCommitPayload = {
  content: BoardContent;
  base: BoardContent; // contenu de départ si le board n'a jamais été modifié (positions live)
};

type MatchAction =
  | { type: typeof ACTION_TYPES.SETUP_MATCH;       payload: { matchName: string; isHome: boolean; format: MatchFormat } }
  | { type: typeof ACTION_TYPES.CLEAR_MATCH_SETUP }
  | { type: typeof ACTION_TYPES.VALIDATE_ROSTER; payload: ValidateRosterPayload }
  | { type: typeof ACTION_TYPES.ASSIGN_SET_ROLES; payload: AssignSetRolesPayload }
  | { type: typeof ACTION_TYPES.RESET_ROSTER }
  | { type: typeof ACTION_TYPES.PLAYER_ACTION; payload: { actionKey: ActionKey } }
  | { type: typeof ACTION_TYPES.OPP_SCORE }
  | { type: typeof ACTION_TYPES.OPP_FAULT }
  | { type: typeof ACTION_TYPES.UNDO }
  | { type: typeof ACTION_TYPES.ROTATE }
  | { type: typeof ACTION_TYPES.TOGGLE_AUTO_ROTATE }
  | { type: typeof ACTION_TYPES.LIBERO_SWAP; payload: { liberoId: number } }
  | { type: typeof ACTION_TYPES.CONFIRM_SUB; payload: { outId: number; inId: number } }
  | { type: typeof ACTION_TYPES.CLOSE_SET_BANNER }
  | { type: typeof ACTION_TYPES.RESET_MATCH }
  | { type: typeof ACTION_TYPES.APPLY_MALUS; payload: { target: 'me' | 'opp'; amount: 1 | 2 } }
  | { type: typeof ACTION_TYPES.REVERT_MALUS; payload: { target: 'me' | 'opp'; amount: 1 | 2 } }
  | { type: typeof ACTION_TYPES.FORCE_END_SET }
  | { type: typeof ACTION_TYPES.BOARD_COMMIT; payload: BoardCommitPayload }
  | { type: typeof ACTION_TYPES.BOARD_UNDO }
  | { type: typeof ACTION_TYPES.BOARD_REDO }
  | { type: typeof ACTION_TYPES.BOARD_SELECT; payload: { index: number } }
  | { type: typeof ACTION_TYPES.SET_NOTES; payload: { notes: string } };

type MatchContextValue = {
  state: MatchState;
  actions: {
    setupMatch:      (payload: { matchName: string; isHome: boolean; format: MatchFormat }) => void;
    clearMatchSetup: () => void;
    validateRoster:  (payload: ValidateRosterPayload) => void;
    assignSetRoles:  (payload: AssignSetRolesPayload) => void;
    resetRoster:     () => void;
    playerAction:    (payload: { actionKey: ActionKey }) => void;
    oppScore:        () => void;
    oppFault:        () => void;
    undo:            () => void;
    rotate:          () => void;
    toggleAutoRotate: () => void;
    liberoSwap:      (payload: { liberoId: number }) => void;
    confirmSub:      (payload: { outId: number; inId: number }) => void;
    closeSetBanner:  () => void;
    resetMatch:      () => void;
    applyMalus:      (payload: { target: 'me' | 'opp'; amount: 1 | 2 }) => void;
    revertMalus:     (payload: { target: 'me' | 'opp'; amount: 1 | 2 }) => void;
    forceEndSet:     () => void;
    boardCommit:     (payload: BoardCommitPayload) => void;
    boardUndo:       () => void;
    boardRedo:       () => void;
    boardSelect:     (index: number) => void;
    setNotes:        (notes: string) => void;
  };
};

const initialState: MatchState = {
  matchName:           null,
  isHome:              null,
  format:              '6x6',
  rosterValidated:     false,
  setSetupPending:     false,
  matchPlayers:        [],
  originalStarterIds:  [],
  availableLiberoIds:  [],
  originalLiberoId:    null,
  liberoId:            null,
  liberoReplacements:  {},
  opponentServing:     false,
  autoRotateEnabled:   true,
  myScore:             0,
  oppScore:            0,
  mySets:              0,
  oppSets:             0,
  setNum:              1,
  setBannerVisible:    false,
  setWinner:           null,
  history:             [],
  trajectory:          [{ x: 0, y: 0 }],
  subHistory:          [],
  substitutionPairs:   {},
  matchHistory:        [],
  setResults:          [],
  lastSetStartPositionMap: {},
  coachBoards:         Array.from({ length: COACH_BOARD_COUNT }, () => null),
  activeCoachBoard:    0,
  notes:               '',
};

const toMatchPlayer = (player: Player, tacticalRole: string): MatchPlayer => ({
  id:      player.id,
  name:    player.name,
  tacticalRole,
  numero:  player.numero,
  onCourt: false,
  pos:     null,
  roles:   player.roles ?? [],
});

// Règle officielle : 25 pts (15 au set décisif), 2 pts d'écart
const checkSetEnd = (myScore: number, oppScore: number, isDecidingSet: boolean): SetWinner => {
  const limit = isDecidingSet ? 15 : 25;
  if (myScore >= limit && myScore - oppScore >= 2) return 'me';
  if (oppScore >= limit && oppScore - myScore >= 2) return 'opp';
  return null;
};

function applyRotation(players: MatchPlayer[]): MatchPlayer[] {
  return players.map(p => {
    if (!p.onCourt || p.pos === null) return p;
    return { ...p, pos: p.pos === 1 ? 6 : p.pos - 1 };
  });
}

function applyAutoLiberoSwap(
  liberoReplacements: Record<number, number>,
  players: MatchPlayer[],
): {
  players: MatchPlayer[];
  swapInfo?: LiberoSwapInfo;
  newLiberoReplacements: Record<number, number>;
} {
  let currentPlayers = players;
  let swapInfo: LiberoSwapInfo | undefined;
  let newLiberoReplacements = liberoReplacements;

  for (const [liberoIdStr, centralId] of Object.entries(liberoReplacements)) {
    const liberoId = Number(liberoIdStr);
    const libero = currentPlayers.find(p => p.id === liberoId);
    if (!libero || !libero.onCourt || libero.pos === null) continue;
    if (BACK_ROW_POSITIONS.has(libero.pos)) continue; // still in back row — no swap needed

    const liberoPos = libero.pos;
    swapInfo = { liberoId, centralId, liberoPos };

    const { [liberoId]: _removed, ...remaining } = newLiberoReplacements;
    newLiberoReplacements = remaining;

    currentPlayers = currentPlayers.map(p => {
      if (p.id === liberoId) return { ...p, onCourt: false, pos: null };
      if (p.id === centralId) return { ...p, onCourt: true, pos: liberoPos };
      return p;
    });

    break; // only one libero on court at a time in practice
  }

  return { players: currentPlayers, swapInfo, newLiberoReplacements };
}

function matchReducer(state: MatchState, action: MatchAction): MatchState {
  switch (action.type) {

    case ACTION_TYPES.SETUP_MATCH:
      return {
        ...state,
        matchName: action.payload.matchName,
        isHome:    action.payload.isHome,
        format:    action.payload.format,
      };

    case ACTION_TYPES.CLEAR_MATCH_SETUP:
      return {
        ...state,
        matchName: null,
        isHome:    null,
        format:    '6x6',
      };

    case ACTION_TYPES.VALIDATE_ROSTER: {
      const { starterIds, benchIds, liberoIds, allPlayers } = action.payload;
      const primaryLiberoId = liberoIds[0] ?? null;

      const build = (ids: number[], tacticalRole: string): MatchPlayer[] =>
        ids.flatMap(id => {
          const player = allPlayers.find(p => p.id === id);
          return player ? [toMatchPlayer(player, tacticalRole)] : [];
        });

      return {
        ...state,
        rosterValidated:    true,
        setSetupPending:    true,
        liberoId:           primaryLiberoId,
        originalLiberoId:   primaryLiberoId,
        availableLiberoIds:  liberoIds,
        liberoReplacements:  {},
        originalStarterIds: starterIds,
        matchPlayers:       [...build(starterIds, ''), ...build(liberoIds, 'Libero'), ...build(benchIds, '')],
      };
    }

    case ACTION_TYPES.ASSIGN_SET_ROLES: {
      const { positionMap, tacticalRoles, liberoActive, newLiberoId } = action.payload;

      // newLiberoId fourni → remplace le libero désigné (désignation initiale ou entre sets)
      const resolvedOriginalLiberoId = newLiberoId !== undefined ? newLiberoId : state.originalLiberoId;
      const liberoAllowed = FORMAT_CONFIG[state.format].libero;
      const effectiveLiberoId = liberoActive && liberoAllowed ? resolvedOriginalLiberoId : null;

      const updatedPlayers = state.matchPlayers.map(p => {
        if (p.id === effectiveLiberoId) {
          return { ...p, onCourt: false, pos: null, tacticalRole: 'Libero' };
        }
        const posEntry = Object.entries(positionMap).find(([, id]) => id === p.id);
        if (posEntry) {
          return {
            ...p,
            onCourt:      true,
            pos:          Number(posEntry[0]),
            tacticalRole: tacticalRoles[p.id] ?? '',
          };
        }
        return { ...p, onCourt: false, pos: null, tacticalRole: tacticalRoles[p.id] ?? '' };
      });

      return {
        ...state,
        setSetupPending:          false,
        liberoId:                 effectiveLiberoId,
        liberoReplacements:       {},
        originalLiberoId:         resolvedOriginalLiberoId,
        matchPlayers:             updatedPlayers,
        lastSetStartPositionMap:  positionMap,
        opponentServing:          action.payload.opponentServesFirst,
      };
    }

    case ACTION_TYPES.RESET_ROSTER:
      return {
        ...state,
        rosterValidated:    false,
        setSetupPending:    false,
        matchPlayers:       [],
        originalStarterIds: [],
      };

    case ACTION_TYPES.PLAYER_ACTION: {
      const mine = ACTION_IS_MINE[action.payload.actionKey];

      const newMyScore  = mine ? state.myScore + 1  : state.myScore;
      const newOppScore = mine ? state.oppScore     : state.oppScore + 1;

      let finalPlayers = state.matchPlayers;
      let newLiberoReplacements = state.liberoReplacements;
      let rotated: true | undefined;
      let liberoAutoSwapped: LiberoSwapInfo | undefined;
      let newOpponentServing = state.opponentServing;

      if (mine && state.opponentServing) {
        if (state.autoRotateEnabled && FORMAT_CONFIG[state.format].rotation) {
          const rotatedPlayers = applyRotation(state.matchPlayers);
          const result = applyAutoLiberoSwap(state.liberoReplacements, rotatedPlayers);
          finalPlayers = result.players;
          newLiberoReplacements = result.newLiberoReplacements;
          rotated = true;
          liberoAutoSwapped = result.swapInfo;
        }
        newOpponentServing = false;
      } else if (!mine) {
        newOpponentServing = true;
      }

      const historyEntry: HistoryEntry = {
        mine,
        ...(rotated ? { rotated } : {}),
        ...(liberoAutoSwapped ? { liberoAutoSwapped } : {}),
      };

      const newTrajectory = [...state.trajectory, { x: newMyScore, y: newOppScore }];

      const matchEvent: MatchHistoryEvent = {
        index:      state.matchHistory.length,
        setNum:     state.setNum,
        scoreAfter: { my: newMyScore, opp: newOppScore },
      };

      const winner = checkSetEnd(newMyScore, newOppScore, state.mySets === 2 && state.oppSets === 2);

      return {
        ...state,
        matchPlayers:       finalPlayers,
        liberoReplacements: newLiberoReplacements,
        opponentServing:    newOpponentServing,
        myScore:            newMyScore,
        oppScore:           newOppScore,
        history:            [...state.history, historyEntry],
        matchHistory:       [...state.matchHistory, matchEvent],
        trajectory:         newTrajectory,
        setBannerVisible:   !!winner && !state.setBannerVisible,
        setWinner:          winner,
        mySets:             winner === 'me'  ? state.mySets + 1  : state.mySets,
        oppSets:            winner === 'opp' ? state.oppSets + 1 : state.oppSets,
      };
    }

    case ACTION_TYPES.OPP_SCORE: {
      const newOppScore = state.oppScore + 1;
      const winner = checkSetEnd(state.myScore, newOppScore, state.mySets === 2 && state.oppSets === 2);
      const matchEvent: MatchHistoryEvent = {
        index:      state.matchHistory.length,
        setNum:     state.setNum,
        scoreAfter: { my: state.myScore, opp: newOppScore },
      };
      return {
        ...state,
        oppScore:           newOppScore,
        opponentServing:    true,
        history:            [...state.history, { mine: false }],
        matchHistory:       [...state.matchHistory, matchEvent],
        trajectory:         [...state.trajectory, { x: state.myScore, y: newOppScore }],
        setBannerVisible:   !!winner && !state.setBannerVisible,
        setWinner:          winner,
        mySets:             state.mySets,
        oppSets:            winner === 'opp' ? state.oppSets + 1 : state.oppSets,
      };
    }

    case ACTION_TYPES.OPP_FAULT: {
      const newMyScore = state.myScore + 1;
      const winner = checkSetEnd(newMyScore, state.oppScore, state.mySets === 2 && state.oppSets === 2);

      let finalPlayers = state.matchPlayers;
      let newLiberoReplacements = state.liberoReplacements;
      let rotated: true | undefined;
      let liberoAutoSwapped: LiberoSwapInfo | undefined;
      let newOpponentServing = state.opponentServing;

      if (state.opponentServing) {
        if (state.autoRotateEnabled && FORMAT_CONFIG[state.format].rotation) {
          const rotatedPlayers = applyRotation(state.matchPlayers);
          const result = applyAutoLiberoSwap(state.liberoReplacements, rotatedPlayers);
          finalPlayers = result.players;
          newLiberoReplacements = result.newLiberoReplacements;
          rotated = true;
          liberoAutoSwapped = result.swapInfo;
        }
        newOpponentServing = false;
      }

      const historyEntry: HistoryEntry = {
        mine: true,
        ...(rotated ? { rotated } : {}),
        ...(liberoAutoSwapped ? { liberoAutoSwapped } : {}),
      };

      const matchEvent: MatchHistoryEvent = {
        index:      state.matchHistory.length,
        setNum:     state.setNum,
        scoreAfter: { my: newMyScore, opp: state.oppScore },
      };

      return {
        ...state,
        matchPlayers:       finalPlayers,
        liberoReplacements: newLiberoReplacements,
        opponentServing:    newOpponentServing,
        myScore:            newMyScore,
        history:            [...state.history, historyEntry],
        matchHistory:       [...state.matchHistory, matchEvent],
        trajectory:         [...state.trajectory, { x: newMyScore, y: state.oppScore }],
        setBannerVisible:   !!winner && !state.setBannerVisible,
        setWinner:          winner,
        mySets:             winner === 'me' ? state.mySets + 1 : state.mySets,
        oppSets:            state.oppSets,
      };
    }

    case ACTION_TYPES.UNDO: {
      if (state.history.length === 0) return state;

      const last = state.history[state.history.length - 1];
      const newHistory    = state.history.slice(0, -1);
      const newTrajectory = state.trajectory.length > 1
        ? state.trajectory.slice(0, -1)
        : state.trajectory;

      let newMyScore  = state.myScore;
      let newOppScore = state.oppScore;

      if (last.mine) newMyScore  = Math.max(0, newMyScore - 1);
      else           newOppScore = Math.max(0, newOppScore - 1);

      let updatedPlayers = state.matchPlayers;
      let restoredLiberoReplacements = state.liberoReplacements;
      let newOpponentServing = state.opponentServing;

      if (last.rotated) {
        if (last.liberoAutoSwapped) {
          const { liberoId, centralId, liberoPos } = last.liberoAutoSwapped;
          updatedPlayers = updatedPlayers.map(p => {
            if (p.id === liberoId) return { ...p, onCourt: true, pos: liberoPos };
            if (p.id === centralId) return { ...p, onCourt: true, pos: null };
            return p;
          });
          restoredLiberoReplacements = { ...state.liberoReplacements, [liberoId]: centralId };
        }
        updatedPlayers = updatedPlayers.map(p => {
          if (!p.onCourt || p.pos === null) return p;
          return { ...p, pos: p.pos === 6 ? 1 : p.pos + 1 };
        });
        newOpponentServing = true;
      }

      const undoingSetWinner = state.setBannerVisible;
      const newMySets  = undoingSetWinner && last.mine  ? state.mySets  - 1 : state.mySets;
      const newOppSets = undoingSetWinner && !last.mine ? state.oppSets - 1 : state.oppSets;

      return {
        ...state,
        myScore:            newMyScore,
        oppScore:           newOppScore,
        history:            newHistory,
        matchHistory:       state.matchHistory.slice(0, -1),
        trajectory:         newTrajectory,
        matchPlayers:       updatedPlayers,
        liberoReplacements: restoredLiberoReplacements,
        opponentServing:    newOpponentServing,
        setBannerVisible:   undoingSetWinner ? false : state.setBannerVisible,
        setWinner:          undoingSetWinner ? null  : state.setWinner,
        mySets:             newMySets,
        oppSets:            newOppSets,
      };
    }

    case ACTION_TYPES.ROTATE: {
      // Règle officielle : chaque poste -1, poste 1 revient à 6.
      // On applique aussi le swap libéro auto pour la parité avec la rotation auto.
      if (!FORMAT_CONFIG[state.format].rotation) return state; // 4x4 : placement fixe
      const rotatedPlayers = applyRotation(state.matchPlayers);
      const result = applyAutoLiberoSwap(state.liberoReplacements, rotatedPlayers);
      return {
        ...state,
        matchPlayers:       result.players,
        liberoReplacements: result.newLiberoReplacements,
      };
    }

    case ACTION_TYPES.TOGGLE_AUTO_ROTATE:
      if (!FORMAT_CONFIG[state.format].rotation) return state;
      return { ...state, autoRotateEnabled: !state.autoRotateEnabled };

    case ACTION_TYPES.LIBERO_SWAP: {
      if (!FORMAT_CONFIG[state.format].libero) return state;
      const { liberoId } = action.payload;
      const libero = state.matchPlayers.find(p => p.id === liberoId);
      if (!libero) return state;

      const replacedId = state.liberoReplacements[liberoId];
      const alreadyReplacedIds = new Set(Object.values(state.liberoReplacements));

      if (replacedId === undefined) {
        // Swap in : trouver un central en zone arrière non déjà remplacé
        const central = state.matchPlayers.find(
          p =>
            p.onCourt &&
            p.tacticalRole === 'Central' &&
            p.pos !== null &&
            BACK_ROW_POSITIONS.has(p.pos) &&
            !alreadyReplacedIds.has(p.id),
        );
        if (!central) return state;
        return {
          ...state,
          liberoId: liberoId,
          liberoReplacements: { ...state.liberoReplacements, [liberoId]: central.id },
          matchPlayers: state.matchPlayers.map(p => {
            if (p.id === liberoId)   return { ...p, onCourt: true,  pos: central.pos };
            if (p.id === central.id) return { ...p, onCourt: true,  pos: null };
            return p;
          }),
        };
      } else {
        // Swap out : remettre le central
        const { [liberoId]: _removed, ...remainingReplacements } = state.liberoReplacements;
        return {
          ...state,
          liberoReplacements: remainingReplacements,
          matchPlayers: state.matchPlayers.map(p => {
            if (p.id === liberoId)   return { ...p, onCourt: false, pos: null };
            if (p.id === replacedId) return { ...p, onCourt: true,  pos: libero.pos };
            return p;
          }),
        };
      }
    }

    case ACTION_TYPES.CONFIRM_SUB: {
      const { outId, inId } = action.payload;
      const outPlayer = state.matchPlayers.find(p => p.id === outId);
      const inPlayer  = state.matchPlayers.find(p => p.id === inId);
      if (!outPlayer || !inPlayer) return state;

      const updatedPlayers = state.matchPlayers.map(p => {
        if (p.id === outId) return { ...p, onCourt: false, pos: null };
        if (p.id === inId)  return { ...p, onCourt: true,  pos: outPlayer.pos, tacticalRole: outPlayer.tacticalRole };
        return p;
      });

      const subEntry: SubEntry = {
        outName: outPlayer.name,
        inName:  inPlayer.name,
        score:   `${state.myScore} – ${state.oppScore}`,
      };

      return {
        ...state,
        matchPlayers:      updatedPlayers,
        subHistory:        [...state.subHistory, subEntry],
        substitutionPairs: { ...state.substitutionPairs, [outId]: inId },
      };
    }

    case ACTION_TYPES.CLOSE_SET_BANNER: {
      const completedSet: SetResult = {
        setNum:   state.setNum,
        myScore:  state.myScore,
        oppScore: state.oppScore,
        winner:   state.setWinner,
      };

      const resetPlayers = state.matchPlayers.map(p => ({
        ...p,
        onCourt: false,
        pos:     null,
      }));

      return {
        ...state,
        myScore:           0,
        oppScore:          0,
        setNum:            state.setNum + 1,
        setBannerVisible:  false,
        setWinner:         null,
        history:           [],
        trajectory:        [{ x: 0, y: 0 }],
        subHistory:        [],
        substitutionPairs: {},
        setResults:        [...state.setResults, completedSet],
        setSetupPending:   true,
        liberoReplacements: {},
        matchPlayers:       resetPlayers,
      };
    }

    case ACTION_TYPES.RESET_MATCH:
      return initialState;

    case ACTION_TYPES.APPLY_MALUS: {
      // Not pushed to `history` — malus is a referee decision, not undoable.
      const { target, amount } = action.payload;
      const newMyScore  = target === 'me'  ? state.myScore  - amount : state.myScore;
      const newOppScore = target === 'opp' ? state.oppScore - amount : state.oppScore;
      const matchEvent: MatchHistoryEvent = {
        index:       state.matchHistory.length,
        setNum:      state.setNum,
        scoreAfter:  { my: newMyScore, opp: newOppScore },
      };
      return {
        ...state,
        myScore:      newMyScore,
        oppScore:     newOppScore,
        matchHistory: [...state.matchHistory, matchEvent],
      };
    }

    case ACTION_TYPES.REVERT_MALUS: {
      // Miroir d'APPLY_MALUS : rend les points et retire l'entrée matchHistory du malus.
      const { target, amount } = action.payload;
      return {
        ...state,
        myScore:      target === 'me'  ? state.myScore  + amount : state.myScore,
        oppScore:     target === 'opp' ? state.oppScore + amount : state.oppScore,
        matchHistory: state.matchHistory.slice(0, -1),
      };
    }

    case ACTION_TYPES.SET_NOTES:
      return { ...state, notes: action.payload.notes };

    case ACTION_TYPES.FORCE_END_SET: {
      const winner: SetWinner =
        state.myScore > state.oppScore ? 'me' :
        state.oppScore > state.myScore ? 'opp' :
        null;
      return {
        ...state,
        setBannerVisible: true,
        setWinner:        winner,
        mySets:           winner === 'me'  ? state.mySets + 1  : state.mySets,
        oppSets:          winner === 'opp' ? state.oppSets + 1 : state.oppSets,
      };
    }

    case ACTION_TYPES.BOARD_COMMIT: {
      const current = state.coachBoards[state.activeCoachBoard] ?? initHistory(action.payload.base);
      return withActiveBoard(state, boardReducer(current, { type: 'COMMIT', content: action.payload.content }));
    }

    case ACTION_TYPES.BOARD_UNDO:
    case ACTION_TYPES.BOARD_REDO: {
      const current = state.coachBoards[state.activeCoachBoard];
      if (!current) return state;
      const type = action.type === ACTION_TYPES.BOARD_UNDO ? 'UNDO' : 'REDO';
      return withActiveBoard(state, boardReducer(current, { type }));
    }

    case ACTION_TYPES.BOARD_SELECT: {
      const { index } = action.payload;
      if (index < 0 || index >= COACH_BOARD_COUNT || index === state.activeCoachBoard) return state;
      return { ...state, activeCoachBoard: index };
    }

    default:
      return state;
  }
}

// Remplace l'historique du board actif (inchangé → même état, pas de re-render).
function withActiveBoard(state: MatchState, next: BoardHistory): MatchState {
  if (next === state.coachBoards[state.activeCoachBoard]) return state;
  return {
    ...state,
    coachBoards: state.coachBoards.map((b, i) => (i === state.activeCoachBoard ? next : b)),
  };
}

const MatchContext = createContext<MatchContextValue | null>(null);

export const MatchProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(matchReducer, initialState);

  // dispatch est stable : actions mémorisées une fois (callbacks stables pour les enfants).
  const actions: MatchContextValue['actions'] = useMemo(() => ({
    setupMatch:      (payload) => dispatch({ type: ACTION_TYPES.SETUP_MATCH,      payload }),
    clearMatchSetup: ()        => dispatch({ type: ACTION_TYPES.CLEAR_MATCH_SETUP }),
    validateRoster:  (payload) => dispatch({ type: ACTION_TYPES.VALIDATE_ROSTER,  payload }),
    assignSetRoles:  (payload) => dispatch({ type: ACTION_TYPES.ASSIGN_SET_ROLES, payload }),
    resetRoster:     ()        => dispatch({ type: ACTION_TYPES.RESET_ROSTER }),
    playerAction:    (payload) => dispatch({ type: ACTION_TYPES.PLAYER_ACTION,    payload }),
    oppScore:        ()        => dispatch({ type: ACTION_TYPES.OPP_SCORE }),
    oppFault:        ()        => dispatch({ type: ACTION_TYPES.OPP_FAULT }),
    undo:            ()        => dispatch({ type: ACTION_TYPES.UNDO }),
    rotate:          ()        => dispatch({ type: ACTION_TYPES.ROTATE }),
    toggleAutoRotate: ()       => dispatch({ type: ACTION_TYPES.TOGGLE_AUTO_ROTATE }),
    liberoSwap:      (payload) => dispatch({ type: ACTION_TYPES.LIBERO_SWAP, payload }),
    confirmSub:      (payload) => dispatch({ type: ACTION_TYPES.CONFIRM_SUB,      payload }),
    closeSetBanner:  ()        => dispatch({ type: ACTION_TYPES.CLOSE_SET_BANNER }),
    resetMatch:      ()        => dispatch({ type: ACTION_TYPES.RESET_MATCH }),
    applyMalus:      (payload) => dispatch({ type: ACTION_TYPES.APPLY_MALUS, payload }),
    revertMalus:     (payload) => dispatch({ type: ACTION_TYPES.REVERT_MALUS, payload }),
    forceEndSet:     ()        => dispatch({ type: ACTION_TYPES.FORCE_END_SET }),
    boardCommit:     (payload) => dispatch({ type: ACTION_TYPES.BOARD_COMMIT, payload }),
    boardUndo:       ()        => dispatch({ type: ACTION_TYPES.BOARD_UNDO }),
    boardRedo:       ()        => dispatch({ type: ACTION_TYPES.BOARD_REDO }),
    boardSelect:     (index)   => dispatch({ type: ACTION_TYPES.BOARD_SELECT, payload: { index } }),
    setNotes:        (notes)   => dispatch({ type: ACTION_TYPES.SET_NOTES, payload: { notes } }),
  }), []);

  return (
    <MatchContext.Provider value={{ state, actions }}>
      {children}
    </MatchContext.Provider>
  );
};

export const useMatch = (): MatchContextValue => {
  const context = useContext(MatchContext);
  if (!context) throw new Error('useMatch doit être utilisé dans un MatchProvider');
  return context;
};