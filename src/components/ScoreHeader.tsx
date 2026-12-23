// ─────────────────────────────────────────────
//  COMPOSANT : EN-TÊTE DU SCORE
//
//  Affiche en permanence :
//    - Le numéro de set en cours
//    - Les sets gagnés (ex: "Sets 1 – 0")
//    - Les scores du set en cours
// ─────────────────────────────────────────────

import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import MalusModal from './MalusModal';
import { useMatch } from '../context/MatchContext';
import { useLiveStats } from '../context/LiveStatsContext';
import { isMalus } from '../data/liveStats';
import { COLORS } from '../constants/theme';
import { styles } from './ScoreHeader.styles';
import EndMatchModal from './EndMatchModal';
import ResetConfirmModal from './ResetConfirmModal';
import ForceEndSetModal from './ForceEndSetModal';
import LiveBroadcastModal, { SYNC_STATUS_COLOR } from './LiveBroadcastModal';
import { useLiveBroadcast } from '../context/LiveBroadcastContext';
import { useUndoLastEvent } from '../hooks/useUndoLastEvent';

type Props = { onRosterPress?: () => void };

const ScoreHeader = ({ onRosterPress }: Props) => {
  const { state, actions } = useMatch();
  const { myScore, oppScore, mySets, oppSets, setNum, rosterValidated, history, setBannerVisible } = state;
  const { canUndo, undoLastEvent } = useUndoLastEvent();
  const undoDisabled = !rosterValidated || !canUndo || setBannerVisible;

  const [endModalVisible, setEndModalVisible]     = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [malusTarget, setMalusTarget] = useState<'me' | 'opp' | null>(null);
  const [forceEndVisible, setForceEndVisible] = useState(false);
  const [liveModalVisible, setLiveModalVisible] = useState(false);
  const { session: liveSession, syncStatus } = useLiveBroadcast();
  const liveDotColor = liveSession ? SYNC_STATUS_COLOR[syncStatus] : COLORS.textDark;
  // Malus fixé en début de set : uniquement avant le premier point, un seul par équipe.
  const { state: liveState, actions: liveActions } = useLiveStats();
  const curSetEvents = liveState.sets[liveState.currentSet] ?? [];
  const malusEnabledFor = (target: 'me' | 'opp'): boolean => {
    const team = target === 'me' ? 'mine' : 'opp';
    return rosterValidated && !setBannerVisible && history.length === 0
      && !curSetEvents.some(e => isMalus(e) && e.team === team);
  };
  const malusMeEnabled  = malusEnabledFor('me');
  const malusOppEnabled = malusEnabledFor('opp');
  const forceEndEnabled = rosterValidated && !setBannerVisible;
  const malusMaxAmount: 1 | 2 = (mySets === 2 && oppSets === 2) ? 1 : 2;

  const handleMalusConfirm = useCallback((amount: 1 | 2) => {
    if (!malusTarget) return;
    actions.applyMalus({ target: malusTarget, amount });
    // Trace dans les events live : le backend recalcule le score depuis les events.
    liveActions.addEvent({
      team:        malusTarget === 'me' ? 'mine' : 'opp',
      playerId:    0,
      jersey:      0,
      playerName:  malusTarget === 'me' ? 'Mon équipe' : 'Adversaire',
      actionKey:   'malus',
      zone:        null,
      zoneStart:   null,
      playerPos:   null,
      poste:       null,
      malusAmount: amount,
    });
  }, [malusTarget, actions, liveActions]);

  return (
    <View style={styles.container}>

      {/* ── Ligne supérieure : reset + set + sets + terminer ── */}
      <View style={styles.topRow}>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => setResetModalVisible(true)}
        >
          <Text style={styles.resetBtnText}>⟳</Text>
        </TouchableOpacity>

        <Pressable
          onLongPress={() => { if (forceEndEnabled) setForceEndVisible(true); }}
          delayLongPress={600}
          style={({ pressed }) => pressed && forceEndEnabled ? { opacity: 0.5 } : undefined}
        >
          <Text style={styles.setLabel}>SET {setNum}</Text>
        </Pressable>

        <View style={styles.setsBadge}>
          <Text style={styles.setsBadgeText}>Sets {mySets} – {oppSets}</Text>
        </View>

        {rosterValidated && onRosterPress && (
          <TouchableOpacity style={styles.rosterBtn} onPress={onRosterPress}>
            <Text style={styles.rosterBtnText}>Équipe</Text>
          </TouchableOpacity>
        )}

        {rosterValidated && (
          <TouchableOpacity
            style={[styles.liveBtn, liveSession && styles.liveBtnActive]}
            onPress={() => setLiveModalVisible(true)}
          >
            <View style={[styles.liveDot, { backgroundColor: liveDotColor }]} />
            <Text style={[styles.liveBtnText, liveSession && styles.liveBtnTextActive]}>LIVE</Text>
          </TouchableOpacity>
        )}

        {rosterValidated && (
          <TouchableOpacity
            style={styles.endBtn}
            onPress={() => setEndModalVisible(true)}
          >
            <Text style={styles.endBtnText}>Terminer</Text>
          </TouchableOpacity>
        )}
      </View>

      <EndMatchModal
        visible={endModalVisible}
        onClose={() => setEndModalVisible(false)}
      />
      <LiveBroadcastModal
        visible={liveModalVisible}
        onClose={() => setLiveModalVisible(false)}
      />
      <ResetConfirmModal
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
      />
      <MalusModal
        visible={malusTarget !== null}
        target={malusTarget ?? 'me'}
        maxAmount={malusMaxAmount}
        onConfirm={handleMalusConfirm}
        onClose={() => setMalusTarget(null)}
      />
      <ForceEndSetModal
        visible={forceEndVisible}
        setNum={setNum}
        myScore={myScore}
        oppScore={oppScore}
        onConfirm={actions.forceEndSet}
        onClose={() => setForceEndVisible(false)}
      />

      {/* ── Scores ── */}
      <View style={styles.scoresRow}>
        <Pressable
          onLongPress={() => { if (malusMeEnabled) setMalusTarget('me'); }}
          delayLongPress={400}
          style={({ pressed }) => [styles.teamBlock, pressed && malusMeEnabled && styles.scorePressedFeedback]}
        >
          <Text style={styles.teamLabel}>MON ÉQUIPE</Text>
          <Text style={styles.scoreHome}>{myScore}</Text>
        </Pressable>

        <Text style={styles.dash}>–</Text>

        <Pressable
          onLongPress={() => { if (malusOppEnabled) setMalusTarget('opp'); }}
          delayLongPress={400}
          style={({ pressed }) => [styles.teamBlock, pressed && malusOppEnabled && styles.scorePressedFeedback]}
        >
          <Text style={styles.teamLabel}>ADVERSAIRE</Text>
          <Text style={styles.scoreAway}>{oppScore}</Text>
        </Pressable>
      </View>

      {/* ── Annuler discret ── */}
      {rosterValidated && (
        <TouchableOpacity
          style={[styles.undoRow, undoDisabled && styles.undoDisabled]}
          onPress={undoLastEvent}
          disabled={undoDisabled}
          activeOpacity={0.5}
        >
          <Text style={styles.undoText}>↩ Annuler</Text>
        </TouchableOpacity>
      )}

    </View>
  );
};

export default ScoreHeader;
