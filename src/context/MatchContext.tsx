import React, { createContext, useContext, useMemo, useReducer } from 'react';
import type { ActionKey } from '../data/players';
import type { MatchFormat } from '../data/matchFormat';
import { clearCachedMatch } from '../data/matchCache';
import { newMatchId } from '../data/matchId';
import { ACTION_TYPES, initialState, matchReducer } from './matchReducer';
import type {
  AssignSetRolesPayload, BoardCommitPayload, MatchState, ValidateRosterPayload,
} from './matchReducer';

export { COACH_BOARD_COUNT } from './matchReducer';
export type { MatchHistoryEvent, MatchPlayer, MatchState } from './matchReducer';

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
    restoreMatch:    (state: MatchState) => void;
    setMatchId:      (matchId: string) => void;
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

const MatchContext = createContext<MatchContextValue | null>(null);

export const MatchProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(matchReducer, initialState);

  // dispatch est stable : actions mémorisées une fois (callbacks stables pour les enfants).
  const actions: MatchContextValue['actions'] = useMemo(() => ({
    setupMatch:      (payload) => dispatch({
      type: ACTION_TYPES.SETUP_MATCH, payload: { ...payload, matchId: newMatchId() },
    }),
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
    // Seule façon de clore un match (envoi, réinitialisation) : son cache local part avec.
    resetMatch:      ()        => {
      clearCachedMatch().catch(() => undefined);
      dispatch({ type: ACTION_TYPES.RESET_MATCH });
    },
    // Un cache écrit par une version antérieure n'a pas d'identifiant.
    restoreMatch:    (payload) => dispatch({
      type: ACTION_TYPES.RESTORE_MATCH, payload: { ...payload, matchId: payload.matchId || newMatchId() },
    }),
    setMatchId:      (payload) => dispatch({ type: ACTION_TYPES.SET_MATCH_ID, payload }),
    applyMalus:      (payload) => dispatch({ type: ACTION_TYPES.APPLY_MALUS, payload }),
    revertMalus:     (payload) => dispatch({ type: ACTION_TYPES.REVERT_MALUS, payload }),
    forceEndSet:     ()        => dispatch({ type: ACTION_TYPES.FORCE_END_SET }),
    boardCommit:     (payload) => dispatch({ type: ACTION_TYPES.BOARD_COMMIT, payload }),
    boardUndo:       ()        => dispatch({ type: ACTION_TYPES.BOARD_UNDO }),
    boardRedo:       ()        => dispatch({ type: ACTION_TYPES.BOARD_REDO }),
    boardSelect:     (index)   => dispatch({ type: ACTION_TYPES.BOARD_SELECT, payload: { index } }),
    setNotes:        (notes)   => dispatch({ type: ACTION_TYPES.SET_NOTES, payload: { notes } }),
  }), []);

  const value = useMemo(() => ({ state, actions }), [state, actions]);

  return (
    <MatchContext.Provider value={value}>
      {children}
    </MatchContext.Provider>
  );
};

export const useMatch = (): MatchContextValue => {
  const context = useContext(MatchContext);
  if (!context) throw new Error('useMatch doit être utilisé dans un MatchProvider');
  return context;
};
