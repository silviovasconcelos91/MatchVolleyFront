import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { ApiError, errorStatus, rateLimitMessage } from '../data/apiError';
import { addTeamMember, changeMemberRole, fetchTeamMembers, removeTeamMember } from '../data/teamSharingApi';
import type { TeamMember } from '../data/teamSharingApi';
import type { TeamRole } from '../data/teams';
import { COLORS, FONT_SIZE, RADIUS, SPACING } from '../constants/theme';
import { confirmAction } from './confirmAction';

type Props = { teamId: number; teamName: string };

const MAX_PSEUDO_LENGTH = 100; // backend limit

const ROLES: TeamRole[] = ['VIEWER', 'RECORDER'];
const ROLE_LABEL: Record<TeamRole, string> = { VIEWER: 'Consultation', RECORDER: 'Saisie' };
const ROLE_HINT: Record<TeamRole, string> = {
  VIEWER:   'Voit les joueurs, les matchs et les stats.',
  RECORDER: 'Voit tout et peut aussi saisir des matchs.',
};

type RolePickerProps = {
  value: TeamRole;
  disabled: boolean;
  onChange: (role: TeamRole) => void;
};

const RolePicker = ({ value, disabled, onChange }: RolePickerProps) => (
  <View style={styles.roles}>
    {ROLES.map(role => {
      const active = role === value;
      return (
        <TouchableOpacity
          key={role}
          style={[styles.role, active && styles.roleActive]}
          onPress={() => onChange(role)}
          disabled={disabled || active}
          accessibilityState={{ selected: active }}
        >
          <Text style={[styles.roleText, active && styles.roleTextActive]}>{ROLE_LABEL[role]}</Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const addErrorMessage = (error: unknown): string => {
  switch (errorStatus(error)) {
    case 404: return 'Aucun compte ne porte exactement ce pseudo. Vérifiez les majuscules.';
    case 409: return 'Ce compte a déjà accès à l\'équipe.';
    case 429: return rateLimitMessage(error instanceof ApiError ? error.retryAfter : null);
    default:  return 'Impossible d\'ajouter ce membre. Vérifier la connexion.';
  }
};

const formatDate = (iso: string): string => new Date(iso).toLocaleDateString('fr-FR');

// Accounts the owner shares the team with.
const TeamMembersPanel = ({ teamId, teamName }: Props) => {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pseudo, setPseudo] = useState('');
  const [newRole, setNewRole] = useState<TeamRole>('VIEWER');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMembers(await fetchTeamMembers(teamId));
    } catch {
      setError('Impossible de charger les membres.');
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => { void load(); }, [load]);

  const handleAdd = () => confirmAction({
    title: 'Partager l\'équipe',
    message: `Donner à « ${pseudo} » l'accès à ${teamName} ?\n\n`
      + `Accès immédiat, rôle ${ROLE_LABEL[newRole]}. ${ROLE_HINT[newRole]}`,
    confirmLabel: 'Partager',
    onConfirm: async () => {
      setLoading(true);
      setError(null);
      try {
        await addTeamMember(teamId, pseudo, newRole);
      } catch (e) {
        setError(addErrorMessage(e));
        setLoading(false);
        return;
      }
      setPseudo('');
      await load();
    },
  });

  const changeRole = async (member: TeamMember, role: TeamRole) => {
    setLoading(true);
    setError(null);
    try {
      await changeMemberRole(teamId, member.userId, role);
    } catch (e) {
      // 404: no longer a member, the reload shows it.
      if (errorStatus(e) !== 404) {
        setError('Impossible de changer le rôle. Vérifier la connexion.');
        setLoading(false);
        return;
      }
    }
    await load();
  };

  const handleRoleChange = (member: TeamMember, role: TeamRole) => {
    if (role === 'RECORDER') {
      void changeRole(member, role);
      return;
    }
    confirmAction({
      title: 'Passer en consultation',
      message: `${member.pseudo} ne pourra plus saisir de match pour ${teamName}.\n\n`
        + 'S\'il en saisit un en ce moment, sa diffusion s\'arrêtera et il ne pourra plus l\'envoyer.',
      confirmLabel: 'Passer en consultation',
      onConfirm: () => { void changeRole(member, role); },
    });
  };

  const handleRemove = (member: TeamMember) => confirmAction({
    title: 'Retirer l\'accès',
    message: `Retirer à ${member.pseudo} l'accès à ${teamName} ?\n\n`
      + 'S\'il saisit un match en ce moment, sa diffusion s\'arrêtera et il ne pourra plus l\'envoyer. '
      + 'Les matchs déjà envoyés restent dans l\'équipe.',
    confirmLabel: 'Retirer',
    onConfirm: async () => {
      setLoading(true);
      setError(null);
      try {
        await removeTeamMember(teamId, member.userId);
      } catch (e) {
        // 404: already gone, the reload shows it.
        if (errorStatus(e) !== 404) {
          setError('Impossible de retirer ce membre. Vérifier la connexion.');
          setLoading(false);
          return;
        }
      }
      await load();
    },
  });

  const canAdd = pseudo.trim().length > 0 && !loading;

  return (
    <View>
      <Text style={styles.label}>AJOUTER UN COMPTE — pseudo exact, majuscules comprises</Text>
      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          value={pseudo}
          onChangeText={setPseudo}
          maxLength={MAX_PSEUDO_LENGTH}
          placeholder="Pseudo"
          placeholderTextColor={COLORS.textDark}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.addBtn, !canAdd && styles.addBtnDisabled]}
          onPress={handleAdd}
          disabled={!canAdd}
        >
          <Text style={styles.addBtnText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      <RolePicker value={newRole} disabled={loading} onChange={setNewRole} />
      <Text style={styles.roleHint}>{ROLE_HINT[newRole]}</Text>

      {error !== null && <Text style={styles.error}>{error}</Text>}
      {loading && <ActivityIndicator color={COLORS.blue} style={styles.loader} />}

      {members === null && !loading && (
        <TouchableOpacity style={styles.retryBtn} onPress={() => void load()}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      )}

      {members?.length === 0 && !loading && (
        <Text style={styles.empty}>Équipe partagée avec personne pour l'instant.</Text>
      )}

      {members?.map(member => (
        <View key={member.userId} style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.pseudo}>{member.pseudo}</Text>
            <Text style={styles.since}>Depuis le {formatDate(member.joinedAt)}</Text>
            <RolePicker
              value={member.role}
              disabled={loading}
              onChange={role => handleRoleChange(member, role)}
            />
          </View>
          <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(member)} disabled={loading}>
            <Text style={styles.removeText}>Retirer</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: FONT_SIZE.xs, color: COLORS.textMuted, letterSpacing: 1, marginBottom: SPACING.sm },
  addRow: { flexDirection: 'row', gap: SPACING.sm },
  input: {
    flex: 1, minWidth: 0, backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 2,
    fontSize: FONT_SIZE.md, color: COLORS.textPrimary,
  },
  addBtn: {
    justifyContent: 'center', backgroundColor: COLORS.blue,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.lg,
  },
  addBtnDisabled: { backgroundColor: COLORS.border },
  addBtnText: { fontSize: FONT_SIZE.md, color: COLORS.onAccent, fontWeight: '500' },
  roles: { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.sm },
  role: {
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.xs + 2, borderWidth: 1,
    borderColor: COLORS.border, borderRadius: RADIUS.sm, backgroundColor: COLORS.bgInput,
  },
  roleActive: { borderColor: `${COLORS.blue}66`, backgroundColor: `${COLORS.blue}18` },
  roleText: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  roleTextActive: { color: COLORS.blue, fontWeight: '500' },
  roleHint: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, marginTop: SPACING.xs, marginBottom: SPACING.md },
  error: { fontSize: FONT_SIZE.md, color: COLORS.redLight, marginBottom: SPACING.sm },
  loader: { marginVertical: SPACING.md },
  retryBtn: { alignSelf: 'center', padding: SPACING.md },
  retryText: { fontSize: FONT_SIZE.md, color: COLORS.blue },
  empty: { fontSize: FONT_SIZE.md, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.xl },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  info: { flex: 1, minWidth: 0 },
  pseudo: { fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.textPrimary },
  since: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, marginTop: 2 },
  removeBtn: { padding: SPACING.sm },
  removeText: { fontSize: FONT_SIZE.md, color: COLORS.redLight },
});

export default TeamMembersPanel;
