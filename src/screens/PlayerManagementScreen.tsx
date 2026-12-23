import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { confirmAction } from '../components/confirmAction';
import { useTeam } from '../context/TeamContext';
import type { Player, PlayerRole } from '../data/players';
import { PLAYER_ROLES } from '../data/players';
import { COLORS, SPACING, getPlayerColor } from '../constants/theme';
import { styles } from './PlayerManagementScreen.styles';
import {
  deletePlayer, fetchAllPlayers, savePlayer, saveTeam, updateTeamRoster,
} from '../data/playerApi';
import { canManageSharing, isSharedTeam } from '../data/teams';
import PlayerAvatar from '../components/PlayerAvatar';
import SharedTeamBadge from '../components/SharedTeamBadge';
import SharedTeamPanel from '../components/SharedTeamPanel';
import TeamMembersPanel from '../components/TeamMembersPanel';

// ── Types ──
type Tab = 'players' | 'teams';
type TeamTab = 'roster' | 'members';
type TeamRef = { id: number; name: string; color: string };
type PlayerWithTeam = Player & { teamId: number; teamName: string; teamColor: string; allTeams: TeamRef[] };
type PlayerForm = { name: string; numero: string; teamIds: number[]; roles: PlayerRole[] };
type TeamForm   = { name: string; city: string; logoColor: string };

const PRESET_COLORS = ['#4fc3f7','#81c784','#ffb74d','#f06292','#ce93d8','#4db6ac','#ff8a65','#fff176'];

const emptyPlayerForm = (): PlayerForm =>
  ({ name: '', numero: '', teamIds: [], roles: [] });
// Limites du backend (400 au-delà).
const MAX_NAME_LENGTH = 255;
const MAX_CITY_LENGTH = 100;

const emptyTeamForm = (): TeamForm => ({ name: '', city: '', logoColor: PRESET_COLORS[0] });

type Props = { onClose: () => void };

const PlayerManagementScreen = ({ onClose }: Props) => {
  const { state: teamState, actions: teamActions } = useTeam();
  const { teams } = teamState;
  // Seules les équipes du compte sont modifiables ; les équipes partagées sont en lecture seule.
  const ownTeams = useMemo(() => teams.filter(t => !isSharedTeam(t)), [teams]);

  const [tab, setTab] = useState<Tab>('players');

  // ── Joueurs : formulaire ──
  const [playerForm, setPlayerForm]          = useState<PlayerForm>(emptyPlayerForm());
  const [editingPlayerId, setEditingPlayerId] = useState<number | null>(null);
  const [playerFormOpen, setPlayerFormOpen]  = useState(false);

  // ── Équipes : création équipe ──
  const [teamForm, setTeamForm]         = useState<TeamForm>(emptyTeamForm());
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  // Création d'équipe lancée depuis l'onglet Joueurs → y revenir après succès
  const [returnToPlayers, setReturnToPlayers] = useState(false);

  // ── Équipes : gestion roster ──
  const [selectedTeamId, setSelectedTeamId]             = useState<number | null>(null);
  const [originalPlayerIds, setOriginalPlayerIds]       = useState<Set<number>>(new Set());
  const [currentPlayerIds, setCurrentPlayerIds]         = useState<Set<number>>(new Set());

  const [teamTab, setTeamTab]                           = useState<TeamTab>('roster');

  // ── Loading / erreur ──
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  // ── Tous les joueurs (y compris sans équipe) ──
  const [allPlayersList, setAllPlayersList] = useState<Player[]>([]);

  useEffect(() => {
    fetchAllPlayers()
      .then(setAllPlayersList)
      .catch(() => setError('Impossible de charger les joueurs.'));
  }, []); // fetch une seule fois au montage

  // ── Joueurs aplatis avec infos équipes ──
  const allPlayers: PlayerWithTeam[] = useMemo(() => {
    const playerTeams = new Map<number, TeamRef[]>();
    for (const t of ownTeams) {
      for (const p of t.players) {
        const refs = playerTeams.get(p.id) ?? [];
        refs.push({ id: t.id, name: t.name, color: t.logoColor });
        playerTeams.set(p.id, refs);
      }
    }
    // Base = allPlayersList si disponible, sinon fallback teams
    const base: Player[] = allPlayersList.length > 0
      ? allPlayersList
      : ownTeams.flatMap(t => t.players);

    const seen = new Set<number>();
    return base
      .filter(p => { if (seen.has(p.id)) return false; seen.add(p.id); return true; })
      .map(p => {
        const refs = playerTeams.get(p.id) ?? [];
        const first = refs[0];
        return {
          ...p,
          teamId:    first?.id    ?? 0,
          teamName:  first?.name  ?? '',
          teamColor: first?.color ?? COLORS.textDark,
          allTeams:  refs,
        };
      });
  }, [ownTeams, allPlayersList]);

  // ── Diff pour valider le roster ──
  const toAdd    = [...currentPlayerIds].filter(id => !originalPlayerIds.has(id));
  const toRemove = [...originalPlayerIds].filter(id => !currentPlayerIds.has(id));
  const hasChanges = toAdd.length > 0 || toRemove.length > 0;

  // ══════════════════════════════════════════
  //  JOUEURS — handlers
  // ══════════════════════════════════════════

  const openCreatePlayer = () => {
    if (ownTeams.length === 0) return;
    setEditingPlayerId(null);
    // Une seule équipe disponible → pré-sélectionnée par défaut
    const defaultTeamIds = ownTeams.length === 1 ? [ownTeams[0].id] : [];
    setPlayerForm({ ...emptyPlayerForm(), teamIds: defaultTeamIds });
    setError(null);
    setPlayerFormOpen(true);
  };

  const openEditPlayer = (p: PlayerWithTeam) => {
    setEditingPlayerId(p.id);
    const playerTeamIds = ownTeams.filter(t => t.players.some(tp => tp.id === p.id)).map(t => t.id);
    setPlayerForm({ name: p.name, numero: String(p.numero), teamIds: playerTeamIds, roles: p.roles ?? [] });
    setError(null);
    setPlayerFormOpen(true);
  };

  const closePlayerForm = () => { setPlayerFormOpen(false); setError(null); };

  // Aucune équipe → redirige vers l'onglet Équipes avec le formulaire ouvert
  const goCreateTeam = () => {
    setTab('teams');
    setPlayerFormOpen(false);
    setTeamFormOpen(true);
    setReturnToPlayers(true);
    setError(null);
  };

  const handleSavePlayer = async () => {
    if (!playerForm.name.trim() || !playerForm.numero.trim() || playerForm.teamIds.length === 0) return;
    setLoading(true); setError(null);
    try {
      const saved = await savePlayer(editingPlayerId, {
        teamIds: playerForm.teamIds,
        name:    playerForm.name.trim(),
        numero:  Number(playerForm.numero),
        roles:   playerForm.roles,
      });
      setAllPlayersList(prev => editingPlayerId !== null
        ? prev.map(p => (p.id === saved.id ? saved : p))
        : [...prev, saved]);
      teamActions.reload(); // met à jour teams.players pour roster view
      closePlayerForm();
    } catch { setError('Erreur réseau.'); }
    finally  { setLoading(false); }
  };

  const handleDeletePlayer = (p: PlayerWithTeam) => {
    confirmAction({
      title: 'Supprimer',
      message: `Supprimer ${p.name} ?`,
      confirmLabel: 'Supprimer',
      onConfirm: async () => {
        const deletedId = p.id;
        setLoading(true);
        try {
          await deletePlayer(deletedId);
          setAllPlayersList(prev => prev.filter(x => x.id !== deletedId));
          teamActions.reload(); // met à jour teams.players
        } catch { setError('Impossible de supprimer.'); }
        finally  { setLoading(false); }
      },
    });
  };

  // ══════════════════════════════════════════
  //  ÉQUIPES — handlers
  // ══════════════════════════════════════════

  const openTeamRoster = (teamId: number) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;
    const ids = new Set(team.players.map(p => p.id));
    setOriginalPlayerIds(ids);
    setCurrentPlayerIds(new Set(ids));
    setSelectedTeamId(teamId);
    setTeamTab('roster');
    setError(null);
  };

  const closeTeamRoster = () => {
    setSelectedTeamId(null);
    setOriginalPlayerIds(new Set());
    setCurrentPlayerIds(new Set());
    setError(null);
  };

  const togglePlayer = (playerId: number) => {
    setCurrentPlayerIds(prev => {
      const next = new Set(prev);
      if (next.has(playerId)) next.delete(playerId); else next.add(playerId);
      return next;
    });
  };

  const handleValidateRoster = async () => {
    if (!hasChanges || selectedTeamId === null) return;
    setLoading(true); setError(null);
    try {
      await updateTeamRoster(selectedTeamId, toAdd, toRemove);
      teamActions.reload();
      closeTeamRoster();
    } catch { setError('Erreur réseau lors de la validation.'); }
    finally  { setLoading(false); }
  };

  const handleSaveTeam = async () => {
    if (!teamForm.name.trim() || !teamForm.city.trim()) return;
    setLoading(true); setError(null);
    try {
      await saveTeam({ name: teamForm.name.trim(), city: teamForm.city.trim(), logoColor: teamForm.logoColor });
      teamActions.reload();
      setTeamFormOpen(false);
      setTeamForm(emptyTeamForm());
      if (returnToPlayers) {
        setTab('players');
        setReturnToPlayers(false);
      }
    } catch { setError('Erreur réseau.'); }
    finally  { setLoading(false); }
  };

  const canSavePlayer = playerForm.name.trim().length > 0 && playerForm.numero.trim().length > 0 && playerForm.teamIds.length > 0;
  const canSaveTeam   = teamForm.name.trim().length > 0 && teamForm.city.trim().length > 0;
  const selectedTeam  = teams.find(t => t.id === selectedTeamId);
  const sharedTeam    = selectedTeam && isSharedTeam(selectedTeam) ? selectedTeam : null;
  const sharingTeam   = selectedTeam && canManageSharing(selectedTeam) ? selectedTeam : null;
  const membersOpen   = sharingTeam !== null && teamTab === 'members';
  const rosterOpen    = selectedTeamId !== null && sharedTeam === null && !membersOpen;

  // ══════════════════════════════════════════
  //  RENDER
  // ══════════════════════════════════════════

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={selectedTeamId !== null ? closeTeamRoster : onClose}>
          <Text style={styles.backBtn}>
            {selectedTeamId !== null ? `← ${selectedTeam?.name ?? 'Équipes'}` : '← Retour'}
          </Text>
        </TouchableOpacity>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>
            {selectedTeamId === null ? 'Gestion équipes & joueurs' : membersOpen ? 'Membres de l\'équipe' : 'Joueurs de l\'équipe'}
          </Text>
          {rosterOpen && (
            <TouchableOpacity
              style={[styles.validateBtn, (!hasChanges || loading) && styles.validateBtnDisabled]}
              onPress={handleValidateRoster}
              disabled={!hasChanges || loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.onAccent} size="small" />
                : <Text style={styles.validateBtnText}>Valider</Text>
              }
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Onglets (masqués pendant gestion roster) */}
      {selectedTeamId === null && (
        <View style={styles.tabBar}>
          {(['players', 'teams'] as Tab[]).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.tabItem, tab === t && styles.tabItemActive]}
              onPress={() => { setTab(t); setPlayerFormOpen(false); setTeamFormOpen(false); setReturnToPlayers(false); setError(null); }}
            >
              <Text style={[styles.tabLabel, tab === t && styles.tabLabelActive]}>
                {t === 'players' ? 'Joueurs' : 'Équipes'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Équipe du compte, API avec partage : effectif ou membres */}
      {sharingTeam !== null && (
        <View style={styles.tabBar}>
          {(['roster', 'members'] as TeamTab[]).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.tabItem, teamTab === t && styles.tabItemActive]}
              onPress={() => { setTeamTab(t); setError(null); }}
            >
              <Text style={[styles.tabLabel, teamTab === t && styles.tabLabelActive]}>
                {t === 'roster' ? 'Effectif' : 'Membres'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ═══════════════ ROSTER ÉQUIPE ═══════════════ */}
        {sharedTeam !== null && (
          <SharedTeamPanel
            team={sharedTeam}
            onLeft={() => { closeTeamRoster(); teamActions.reload(); }}
          />
        )}

        {membersOpen && <TeamMembersPanel teamId={sharingTeam.id} teamName={sharingTeam.name} />}

        {rosterOpen && (
          <>
            {(toAdd.length > 0 || toRemove.length > 0) && (
              <View style={styles.diffBanner}>
                {toAdd.length > 0    && <Text style={styles.diffAdd}>+{toAdd.length} ajout{toAdd.length > 1 ? 's' : ''}</Text>}
                {toRemove.length > 0 && <Text style={styles.diffRemove}>−{toRemove.length} retrait{toRemove.length > 1 ? 's' : ''}</Text>}
              </View>
            )}

            <Text style={styles.sectionLabel}>TOUS LES JOUEURS — cocher pour inclure dans l'équipe</Text>

            {allPlayers.length === 0
              ? <Text style={styles.emptyText}>Aucun joueur. Créez-en dans l'onglet Joueurs.</Text>
              : allPlayers.map(p => {
                  const inTeam    = currentPlayerIds.has(p.id);
                  const wasInTeam = originalPlayerIds.has(p.id);
                  const changed   = inTeam !== wasInTeam;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[styles.rosterRow, changed && (inTeam ? styles.rosterRowAdded : styles.rosterRowRemoved)]}
                      onPress={() => togglePlayer(p.id)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.checkbox, inTeam && styles.checkboxChecked]}>
                        {inTeam && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                      <PlayerAvatar name={p.name} color={getPlayerColor(p.id)} size={30} />
                      <View style={styles.rosterInfo}>
                        <Text style={[styles.rosterName, !inTeam && styles.rosterNameOff]}>{p.name}</Text>
                        <View style={styles.rosterMeta}>
                          <Text style={styles.rosterNumero}>#{p.numero}</Text>
                          {p.allTeams.filter(t => t.id !== selectedTeamId).map(t => (
                            <View key={t.id} style={[styles.otherTeamBadge, { borderColor: t.color + '55', backgroundColor: t.color + '18' }]}>
                              <Text style={[styles.otherTeamText, { color: t.color }]}>{t.name}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })
            }
          </>
        )}

        {/* ═══════════════ JOUEURS ═══════════════ */}
        {selectedTeamId === null && tab === 'players' && (
          <>
            {!playerFormOpen && ownTeams.length === 0 && teamState.loading && (
              <ActivityIndicator color={COLORS.blue} style={styles.teamsLoader} />
            )}

            {!playerFormOpen && ownTeams.length === 0 && !teamState.loading && (
              <View style={styles.noTeamCard}>
                <Text style={styles.noTeamText}>
                  Créez d'abord une équipe pour pouvoir ajouter des joueurs.
                </Text>
                <TouchableOpacity style={styles.addBtn} onPress={goCreateTeam}>
                  <Text style={styles.addBtnText}>+ Créer une équipe</Text>
                </TouchableOpacity>
              </View>
            )}

            {!playerFormOpen && ownTeams.length > 0 && (
              <TouchableOpacity style={styles.addBtn} onPress={openCreatePlayer}>
                <Text style={styles.addBtnText}>+ Nouveau joueur</Text>
              </TouchableOpacity>
            )}

            {playerFormOpen && (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>
                  {editingPlayerId !== null ? 'Modifier le joueur' : 'Nouveau joueur'}
                </Text>

                <Text style={styles.fieldLabel}>Équipes *</Text>
                <View style={styles.teamChips}>
                  {ownTeams.map(t => {
                    const active = playerForm.teamIds.includes(t.id);
                    return (
                      <TouchableOpacity
                        key={t.id}
                        style={[styles.teamChip, active && styles.teamChipActive]}
                        onPress={() => setPlayerForm(f => ({
                          ...f,
                          teamIds: active
                            ? f.teamIds.filter(id => id !== t.id)
                            : [...f.teamIds, t.id],
                        }))}
                      >
                        <View style={[styles.teamDot, { backgroundColor: t.logoColor }]} />
                        <Text style={[styles.teamChipText, active && styles.teamChipTextActive]}>{t.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>Nom complet *</Text>
                <TextInput style={styles.input} value={playerForm.name}
                  onChangeText={v => setPlayerForm(f => ({ ...f, name: v }))}
                  maxLength={MAX_NAME_LENGTH} placeholder="ex: Léa Martin" placeholderTextColor={COLORS.textDark} autoCapitalize="words" />

                <Text style={styles.fieldLabel}>Numéro *</Text>
                <TextInput style={styles.input} value={playerForm.numero}
                  onChangeText={v => setPlayerForm(f => ({ ...f, numero: v }))}
                  placeholder="7" placeholderTextColor={COLORS.textDark} keyboardType="number-pad" maxLength={3} />

                <Text style={styles.fieldLabel}>Rôles</Text>
                <View style={styles.roleChips}>
                  {PLAYER_ROLES.map(role => {
                    const active = playerForm.roles.includes(role);
                    return (
                      <TouchableOpacity
                        key={role}
                        style={[styles.roleChip, active && styles.roleChipActive]}
                        onPress={() => setPlayerForm(f => ({
                          ...f,
                          roles: active
                            ? f.roles.filter(r => r !== role)
                            : [...f.roles, role],
                        }))}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                          {role}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={closePlayerForm}>
                    <Text style={styles.cancelBtnText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.saveBtn, (!canSavePlayer || loading) && styles.saveBtnDisabled]}
                    onPress={handleSavePlayer} disabled={!canSavePlayer || loading}
                  >
                    {loading ? <ActivityIndicator color={COLORS.onAccent} size="small" /> :
                      <Text style={styles.saveBtnText}>{editingPlayerId !== null ? 'Enregistrer' : 'Créer'}</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {allPlayers.length === 0
              ? <Text style={styles.emptyText}>Aucun joueur.</Text>
              : allPlayers.map(p => (
                <View key={p.id} style={styles.playerRow}>
                  <PlayerAvatar name={p.name} color={getPlayerColor(p.id)} size={32} />
                  <View style={styles.playerInfo}>
                    <Text style={styles.playerName}>{p.name}</Text>
                    <View style={styles.playerMeta}>
                      <Text style={styles.playerNumero}>#{p.numero}</Text>
                      {p.allTeams.map(t => (
                        <View key={t.id} style={[styles.teamBadge, { borderColor: t.color + '55', backgroundColor: t.color + '18' }]}>
                          <Text style={[styles.teamBadgeText, { color: t.color }]}>{t.name}</Text>
                        </View>
                      ))}
                      {(p.roles ?? []).map(role => (
                        <View key={role} style={styles.roleBadge}>
                          <Text style={styles.roleBadgeText}>{role}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openEditPlayer(p)}>
                    <Text style={styles.editBtnText}>✎</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeletePlayer(p)}>
                    <Text style={styles.deleteBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            }
          </>
        )}

        {/* ═══════════════ ÉQUIPES ═══════════════ */}
        {selectedTeamId === null && tab === 'teams' && (
          <>
            {!teamFormOpen && (
              <TouchableOpacity style={styles.addBtn} onPress={() => { setTeamFormOpen(true); setError(null); }}>
                <Text style={styles.addBtnText}>+ Nouvelle équipe</Text>
              </TouchableOpacity>
            )}

            {teamFormOpen && (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Nouvelle équipe</Text>

                <Text style={styles.fieldLabel}>Nom *</Text>
                <TextInput style={styles.input} value={teamForm.name}
                  onChangeText={v => setTeamForm(f => ({ ...f, name: v }))}
                  maxLength={MAX_NAME_LENGTH} placeholder="ex: Toulouse Volley" placeholderTextColor={COLORS.textDark} autoCapitalize="words" />

                <Text style={styles.fieldLabel}>Ville *</Text>
                <TextInput style={styles.input} value={teamForm.city}
                  onChangeText={v => setTeamForm(f => ({ ...f, city: v }))}
                  maxLength={MAX_CITY_LENGTH} placeholder="ex: Toulouse" placeholderTextColor={COLORS.textDark} autoCapitalize="words" />

                <Text style={styles.fieldLabel}>Couleur</Text>
                <View style={styles.colorPicker}>
                  {PRESET_COLORS.map(c => (
                    <TouchableOpacity key={c}
                      style={[styles.colorChip, { backgroundColor: c }, teamForm.logoColor === c && styles.colorChipSelected]}
                      onPress={() => setTeamForm(f => ({ ...f, logoColor: c }))} />
                  ))}
                </View>

                <View style={styles.formActions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => { setTeamFormOpen(false); setTeamForm(emptyTeamForm()); setReturnToPlayers(false); }}>
                    <Text style={styles.cancelBtnText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.saveBtn, (!canSaveTeam || loading) && styles.saveBtnDisabled]}
                    onPress={handleSaveTeam} disabled={!canSaveTeam || loading}
                  >
                    {loading ? <ActivityIndicator color={COLORS.onAccent} size="small" /> :
                      <Text style={styles.saveBtnText}>Créer</Text>}
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {teams.length === 0
              ? <Text style={styles.emptyText}>Aucune équipe.</Text>
              : teams.map(t => (
                <TouchableOpacity key={t.id} style={styles.teamRow} onPress={() => openTeamRoster(t.id)} activeOpacity={0.7}>
                  <View style={[styles.teamLogo, { backgroundColor: t.logoColor + '22', borderColor: t.logoColor + '55' }]}>
                    <Text style={[styles.teamLogoLetter, { color: t.logoColor }]}>{t.name[0]}</Text>
                  </View>
                  <View style={styles.teamInfo}>
                    <Text style={styles.teamName}>{t.name}</Text>
                    <Text style={styles.teamCity}>{t.city} · {t.players.length} joueurs</Text>
                    <SharedTeamBadge team={t} />
                  </View>
                  <Text style={styles.teamChevron}>›</Text>
                </TouchableOpacity>
              ))
            }
          </>
        )}

        <View style={{ height: SPACING.xxl * 2 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default PlayerManagementScreen;
