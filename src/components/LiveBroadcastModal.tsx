// ─────────────────────────────────────────────
//  MODAL : DIFFUSION EN DIRECT
//
//  Démarre / arrête la diffusion publique du match (overlay OBS / Twitch)
//  et affiche le code à 6 caractères + l'URL publique à partager.
// ─────────────────────────────────────────────

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Switch, ActivityIndicator } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useLiveBroadcast } from '../context/LiveBroadcastContext';
import type { SyncStatus } from '../hooks/useLiveBroadcastSync';
import { COLORS } from '../constants/theme';
import { styles } from './LiveBroadcastModal.styles';
import ModalBase, { modalSharedStyles } from './ModalBase';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export const SYNC_STATUS_COLOR: Record<SyncStatus, string> = {
  synced:  COLORS.green,
  pending: COLORS.yellow,
  offline: COLORS.red,
  error:   COLORS.red,
};

const SYNC_STATUS_LABEL: Record<SyncStatus, string> = {
  synced:  'Synchronisé',
  pending: 'Envoi en attente…',
  offline: 'Hors ligne — nouvel essai automatique',
  error:   'Erreur d\'envoi — données refusées',
};

const LiveBroadcastModal = ({ visible, onClose }: Props) => {
  const { session, status, error, syncStatus, actions } = useLiveBroadcast();

  const [showNames, setShowNames] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const handleCopy = useCallback(() => {
    if (!session) return;
    Clipboard.setStringAsync(session.publicUrl)
      .then(() => setCopied(true))
      .catch(() => {});
  }, [session]);

  const handleStart = useCallback(() => {
    void actions.start(showNames);
  }, [actions, showNames]);

  const handleToggleNames = useCallback((value: boolean) => {
    void actions.setShowPlayerNames(value);
  }, [actions]);

  const handleStop = useCallback(() => {
    void actions.stop();
  }, [actions]);

  const busy = status === 'starting' || status === 'stopping';

  return (
    <ModalBase visible={visible} title="Diffusion en direct" onClose={onClose}>

      {session ? (
        <>
          <View style={styles.codeBox}>
            <Text style={styles.codeLabel}>CODE DU MATCH</Text>
            <Text style={styles.code} selectable>{session.code}</Text>
            <Text style={styles.url} selectable numberOfLines={1}>{session.publicUrl}</Text>
            <TouchableOpacity style={styles.copyBtn} onPress={handleCopy} activeOpacity={0.7}>
              <Text style={styles.copyBtnText}>{copied ? 'Lien copié ✓' : 'Copier le lien'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.syncRow}>
            <View style={[styles.syncDot, { backgroundColor: SYNC_STATUS_COLOR[syncStatus] }]} />
            <Text style={styles.syncText}>{SYNC_STATUS_LABEL[syncStatus]}</Text>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Afficher les noms des joueurs</Text>
            <Switch
              value={session.showPlayerNames}
              onValueChange={handleToggleNames}
              disabled={busy}
              trackColor={{ true: COLORS.green, false: COLORS.border }}
            />
          </View>

          <Text style={styles.hint}>
            OBS : source navigateur avec l'URL + <Text style={styles.hintCode}>?bg=transparent</Text>
            {'  ·  '}<Text style={styles.hintCode}>view=score</Text> / <Text style={styles.hintCode}>graph</Text> / <Text style={styles.hintCode}>full</Text>
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.message}>
            Publie le score en direct sur une page publique (overlay OBS / Twitch),
            accessible avec un code à 6 caractères.
          </Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Afficher les noms des joueurs</Text>
            <Switch
              value={showNames}
              onValueChange={setShowNames}
              disabled={busy}
              trackColor={{ true: COLORS.green, false: COLORS.border }}
            />
          </View>
          {!showNames && (
            <Text style={styles.hint}>Par défaut, seuls les numéros de maillot sont visibles.</Text>
          )}
        </>
      )}

      {error !== null && <Text style={styles.errorText}>{error}</Text>}

      {busy ? (
        <View style={styles.busyRow}>
          <ActivityIndicator color={COLORS.blue} size="small" />
          <Text style={styles.busyText}>{status === 'starting' ? 'Démarrage…' : 'Arrêt…'}</Text>
        </View>
      ) : (
        <View style={modalSharedStyles.actions}>
          <TouchableOpacity style={modalSharedStyles.btnCancel} onPress={onClose}>
            <Text style={modalSharedStyles.btnCancelText}>Fermer</Text>
          </TouchableOpacity>
          {session ? (
            <TouchableOpacity style={styles.btnStop} onPress={handleStop}>
              <Text style={styles.btnStopText}>Arrêter la diffusion</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.btnStart} onPress={handleStart}>
              <Text style={styles.btnStartText}>Démarrer</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

    </ModalBase>
  );
};

export default LiveBroadcastModal;
