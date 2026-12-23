import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { errorStatus } from '../data/apiError';
import { leaveTeam } from '../data/teamSharingApi';
import { canRecordMatches } from '../data/teams';
import type { Team } from '../data/teams';
import { COLORS, FONT_SIZE, RADIUS, SPACING, getPlayerColor } from '../constants/theme';
import { confirmAction } from './confirmAction';
import PlayerAvatar from './PlayerAvatar';

type Props = { team: Team; onLeft: () => void };

// Team shared by another account: read-only roster.
const SharedTeamPanel = ({ team, onLeft }: Props) => {
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLeave = () => confirmAction({
    title: 'Quitter l\'équipe',
    message: `Vous n'aurez plus accès à ${team.name} ni à ses matchs, même ceux que vous avez saisis.\n\n`
      + 'Un match en cours de saisie pour cette équipe ne pourra plus être envoyé.',
    confirmLabel: 'Quitter',
    onConfirm: async () => {
      setLeaving(true);
      setError(null);
      try {
        await leaveTeam(team.id);
      } catch (e) {
        // 404: access already removed, same result.
        if (errorStatus(e) !== 404) {
          setError('Impossible de quitter l\'équipe. Vérifier la connexion.');
          setLeaving(false);
          return;
        }
      }
      onLeft();
    },
  });

  return (
    <View>
      <Text style={styles.info}>
        {canRecordMatches(team)
          ? 'Équipe partagée avec vous : vous pouvez saisir ses matchs et voir ses stats. '
          : 'Équipe partagée avec vous en consultation : vous pouvez voir ses matchs et ses stats. '}
        Seul le propriétaire peut modifier l'effectif.
      </Text>

      {team.players.length === 0 && <Text style={styles.empty}>Aucun joueur dans cette équipe.</Text>}
      {team.players.map(player => (
        <View key={player.id} style={styles.row}>
          <PlayerAvatar name={player.name} color={getPlayerColor(player.id)} size={30} />
          <Text style={styles.name}>{player.name}</Text>
          <Text style={styles.numero}>#{player.numero}</Text>
        </View>
      ))}

      {error !== null && <Text style={styles.error}>{error}</Text>}
      <TouchableOpacity
        style={[styles.leaveBtn, leaving && styles.leaveBtnDisabled]}
        onPress={handleLeave}
        disabled={leaving}
      >
        <Text style={styles.leaveText}>Quitter l'équipe</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  info: { fontSize: FONT_SIZE.md, color: COLORS.textMuted, marginBottom: SPACING.md },
  empty: { fontSize: FONT_SIZE.md, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.xl },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  name: { flex: 1, minWidth: 0, fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.textPrimary },
  numero: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  error: { fontSize: FONT_SIZE.md, color: COLORS.redLight, marginTop: SPACING.md },
  leaveBtn: {
    alignItems: 'center', marginTop: SPACING.xl, paddingVertical: SPACING.sm + 2,
    borderWidth: 1, borderColor: `${COLORS.red}55`, borderRadius: RADIUS.md, backgroundColor: `${COLORS.red}18`,
  },
  leaveBtnDisabled: { opacity: 0.5 },
  leaveText: { fontSize: FONT_SIZE.md, color: COLORS.redLight, fontWeight: '500' },
});

export default SharedTeamPanel;
