import { useCallback } from 'react';
import { useLiveStats } from '../context/LiveStatsContext';
import { useMatch } from '../context/MatchContext';
import { LIVE_ACTION_BY_KEY, isMalus, scoredFor } from '../data/liveStats';

// Annule la dernière saisie du set dans les deux contextes à la fois (events live + score).
// Seul point d'entrée pour annuler : le backend recalcule le score depuis les events,
// annuler d'un seul côté désynchronise l'app et le match enregistré.
export function useUndoLastEvent(): { canUndo: boolean; undoLastEvent: () => void } {
  const { state, actions: liveActions } = useLiveStats();
  const { actions: matchActions } = useMatch();

  const events = state.sets[state.currentSet] ?? [];
  const last = events.length > 0 ? events[events.length - 1] : null;

  const undoLastEvent = useCallback(() => {
    if (!last) return;
    liveActions.undo();
    if (isMalus(last)) {
      if (last.malusAmount) {
        matchActions.revertMalus({ target: last.team === 'mine' ? 'me' : 'opp', amount: last.malusAmount });
      }
      return;
    }
    // Les actions neutres et temps morts n'ont pas touché au score.
    if (scoredFor(last.team, LIVE_ACTION_BY_KEY[last.actionKey]) !== null) matchActions.undo();
  }, [last, liveActions, matchActions]);

  return { canUndo: last !== null, undoLastEvent };
}
