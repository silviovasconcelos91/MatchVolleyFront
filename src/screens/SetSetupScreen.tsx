// ─────────────────────────────────────────────
//  ÉCRAN : CONFIGURATION DU SET
//
//  Affiché avant chaque set (y compris le Set 1)
//  pour permettre au coach de :
//    - Placer les joueurs sur le terrain (grille 3×2)
//      Échange terrain ↔ terrain : tap 2 cases
//      Échange banc → terrain    : tap banc puis case
//    - Assigner les rôles tactiques
//      (R4, Central, Passeur, Pointu)
//
//  Les rôles du set précédent sont pré-remplis.
//  Le libero est affiché en lecture seule.
// ─────────────────────────────────────────────

import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
} from 'react-native';
import { useMatch } from '../context/MatchContext';
import { FORMAT_CONFIG } from '../data/matchFormat';
import { getPositionColor, COLORS, SPACING } from '../constants/theme';
import { styles } from './SetSetupScreen.styles';
import PlayerAvatar from '../components/PlayerAvatar';

// Rôles disponibles pour les joueurs terrain (libero exclu — il est fixe)
const FIELD_ROLES = ['R4', 'Central', 'Passeur', 'Pointu'] as const;
type FieldRole = typeof FIELD_ROLES[number];

const SetSetupScreen = () => {
  const { state, actions } = useMatch();
  const { originalStarterIds, originalLiberoId, availableLiberoIds, matchPlayers, setNum, lastSetStartPositionMap, setResults } = state;

  // Format du match : taille du terrain, grille, postes fixés par case (4x4)
  const cfg = FORMAT_CONFIG[state.format];
  const fixedRoles = Object.keys(cfg.slotRoles).length > 0;
  const gridCells = useMemo(() => cfg.gridRows.flat(), [cfg]);

  // ── positionMap : pos (1-6) → playerId ──
  const [positionMap, setPositionMap] = useState<Record<number, number>>(() => {
    if (Object.keys(lastSetStartPositionMap).length === cfg.courtSize) return lastSetStartPositionMap;

    const map: Record<number, number> = {};
    originalStarterIds.forEach((id, index) => {
      if (index < cfg.slots.length) map[cfg.slots[index]] = id;
    });
    return map;
  });

  const [swapFromPos, setSwapFromPos] = useState<number | null>(null);
  const [selectedBenchId, setSelectedBenchId] = useState<number | null>(null);

  // Libero actif pour ce set s'il existe au roster
  const liberoActive = originalLiberoId !== null;

  const [opponentServesFirst, setOpponentServesFirst] = useState<boolean>(() => {
    const lastResult = setResults[setResults.length - 1];
    return lastResult ? lastResult.winner === 'opp' : false;
  });

  // ── tacticalRoles : playerId → rôle ──
  const [tacticalRoles, setTacticalRoles] = useState<Record<number, string>>(() => {
    const roles: Record<number, string> = {};
    matchPlayers.forEach(p => {
      if (p.id === originalLiberoId) return;
      if (p.tacticalRole) {
        roles[p.id] = p.tacticalRole;
      } else {
        const suggestion = p.roles.find(r => r !== 'Libero');
        if (suggestion) roles[p.id] = suggestion;
      }
    });
    return roles;
  });

  // ── Joueurs disponibles au banc (liberos exclus, non placés sur le terrain) ──
  const liberoIdSet = useMemo(() => new Set(availableLiberoIds), [availableLiberoIds]);
  const benchPlayers = useMemo(() => {
    const onCourtIds = new Set(Object.values(positionMap));
    return matchPlayers.filter(p => !liberoIdSet.has(p.id) && !onCourtIds.has(p.id));
  }, [matchPlayers, liberoIdSet, positionMap]);

  // ── Joueurs effectivement sur le terrain (dans l'ordre d'affichage) ──
  const courtPlayerIds = useMemo(
    () => gridCells
      .map(pos => (pos === null ? undefined : positionMap[pos]))
      .filter((id): id is number => id !== undefined),
    [gridCells, positionMap],
  );

  // ── Tap sur une case du terrain ──
  const handlePositionTap = useCallback((pos: number) => {
    // Mode "placement depuis banc" : un joueur du banc est sélectionné
    if (selectedBenchId !== null) {
      setPositionMap(prev => ({ ...prev, [pos]: selectedBenchId }));
      setSelectedBenchId(null);
      setSwapFromPos(null);
      return;
    }

    // Mode "échange terrain↔terrain"
    if (swapFromPos === null) {
      setSwapFromPos(pos);
    } else if (swapFromPos === pos) {
      setSwapFromPos(null);
    } else {
      setPositionMap(prev => {
        const playerA = prev[swapFromPos];
        const playerB = prev[pos];
        const newMap  = { ...prev };
        if (playerA !== undefined) newMap[pos] = playerA; else delete newMap[pos];
        if (playerB !== undefined) newMap[swapFromPos] = playerB; else delete newMap[swapFromPos];
        return newMap;
      });
      setSwapFromPos(null);
    }
  }, [selectedBenchId, swapFromPos]);

  // ── Tap sur un joueur du banc ──
  const handleBenchTap = useCallback((id: number) => {
    setSelectedBenchId(prev => prev === id ? null : id);
    setSwapFromPos(null); // annuler tout échange terrain en cours
  }, []);

  // ── Retirer un joueur du terrain (l'envoyer au banc) ──
  const handleRemoveFromCourt = useCallback((pos: number) => {
    setPositionMap(prev => {
      const newMap = { ...prev };
      delete newMap[pos];
      return newMap;
    });
    setSwapFromPos(null);
    setSelectedBenchId(null);
  }, []);

  const selectRole = useCallback((id: number, role: FieldRole) => {
    setTacticalRoles(prev => ({ ...prev, [id]: role }));
  }, []);

  // ── Confirmer et démarrer le set ──
  const handleConfirm = useCallback(() => {
    if (!fixedRoles) {
      actions.assignSetRoles({ positionMap, tacticalRoles, liberoActive, opponentServesFirst });
      return;
    }
    // 4x4 : le poste découle de la case
    const slotTacticalRoles: Record<number, string> = {};
    Object.entries(positionMap).forEach(([zone, playerId]) => {
      const role = cfg.slotRoles[Number(zone)];
      if (role) slotTacticalRoles[playerId] = role;
    });
    actions.assignSetRoles({
      positionMap,
      tacticalRoles: slotTacticalRoles,
      liberoActive: false,
      opponentServesFirst,
    });
  }, [actions, positionMap, tacticalRoles, liberoActive, opponentServesFirst, fixedRoles, cfg]);

  // Texte d'état de la grille
  const gridHint = selectedBenchId !== null
    ? `${matchPlayers.find(p => p.id === selectedBenchId)?.name.split(' ')[0]} → choisir une case`
    : swapFromPos !== null
    ? `P${swapFromPos} sélectionné — choisir la destination`
    : 'tap 2 cases pour échanger';

  const gridHintColor = selectedBenchId !== null
    ? COLORS.green
    : swapFromPos !== null
    ? COLORS.yellow
    : COLORS.blue;

  const courtCount = Object.keys(positionMap).length;

  // Validation des postes tactiques sur les 6 joueurs terrain
  const roleValidation = useMemo(() => {
    const counts: Record<string, number> = { R4: 0, Central: 0, Passeur: 0, Pointu: 0 };
    courtPlayerIds.forEach(id => {
      const r = tacticalRoles[id];
      if (r && r in counts) counts[r]++;
    });
    const missing: string[] = [];
    if (counts.R4      < 2) missing.push(`${2 - counts.R4} R4`);
    if (counts.Central < 2) missing.push(`${2 - counts.Central} Central`);
    if (counts.Passeur < 1) missing.push('1 Passeur');
    if (counts.Pointu  < 1) missing.push('1 Pointu');
    return { counts, missing, valid: missing.length === 0 };
  }, [courtPlayerIds, tacticalRoles]);

  const canStart = courtCount === cfg.courtSize && (fixedRoles || roleValidation.valid);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      {/* ── En-tête ── */}
      <View style={styles.header}>
        {setNum === 1 && (
          <TouchableOpacity style={styles.backBtn} onPress={actions.resetRoster} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>‹ Retour</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.headerSet}>SET {setNum}</Text>
        <Text style={styles.headerTitle}>Configuration de l'équipe</Text>
        <Text style={styles.headerHint}>
          {fixedRoles
            ? `Place ${cfg.courtSize} joueurs sur le terrain`
            : `Place ${cfg.courtSize} joueurs sur le terrain et assigne les rôles`}
        </Text>

        <View style={styles.serveToggle}>
          <Text style={styles.serveLabel}>QUI SERT EN PREMIER ?</Text>
          <View style={styles.serveButtons}>
            <TouchableOpacity
              style={[styles.serveBtn, !opponentServesFirst && styles.serveBtnActive]}
              onPress={() => setOpponentServesFirst(false)}
              activeOpacity={0.7}
            >
              <Text style={[styles.serveBtnText, !opponentServesFirst && styles.serveBtnActiveText]}>
                Mon équipe
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.serveBtn, opponentServesFirst && styles.serveBtnActive]}
              onPress={() => setOpponentServesFirst(true)}
              activeOpacity={0.7}
            >
              <Text style={[styles.serveBtnText, opponentServesFirst && styles.serveBtnActiveText]}>
                Adversaire
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ── Éditeur de positions ── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          TERRAIN{'  ·  '}
          <Text style={{ color: gridHintColor }}>{gridHint}</Text>
          {'  ·  '}
          <Text style={{ color: canStart ? COLORS.green : COLORS.yellow }}>
            {courtCount}/{cfg.courtSize}
          </Text>
        </Text>

        {/* Filet */}
        <View style={styles.netRow}>
          <View style={styles.net} />
          <Text style={styles.netLabel}>FILET</Text>
        </View>

        {/* Grille 3×2 : avant 4,3,2 puis arrière (6x6 : 5,6,1 · 4x4 : passeur seul en 6) */}
        <View style={styles.grid}>
          {gridCells.map((pos, cellIndex) => {
            if (pos === null) return <View key={`spacer-${cellIndex}`} style={styles.cell} />;
            const slotRole  = cfg.slotRoles[pos];
            const playerId  = positionMap[pos];
            const player    = playerId !== undefined
              ? matchPlayers.find(p => p.id === playerId)
              : null;
            const cellRole  = slotRole ?? (player ? tacticalRoles[player.id] ?? '' : '');
            const color = player || slotRole ? getPositionColor(cellRole) : COLORS.border;
            const isSelected = swapFromPos === pos;
            const isTarget   = selectedBenchId !== null; // toutes les cases sont des cibles

            return (
              <TouchableOpacity
                key={pos}
                style={[
                  styles.cell,
                  {
                    borderColor:     isSelected
                      ? color
                      : isTarget && !player
                      ? `${COLORS.green}66`
                      : player
                      ? `${color}55`
                      : COLORS.border,
                    backgroundColor: isSelected
                      ? `${color}22`
                      : isTarget && !player
                      ? `${COLORS.green}11`
                      : COLORS.bgInput,
                    borderWidth:     isSelected || (isTarget && !player) ? 2 : 1,
                  },
                ]}
                onPress={() => handlePositionTap(pos)}
                onLongPress={() => player ? handleRemoveFromCourt(pos) : undefined}
                activeOpacity={0.7}
              >
                {player ? (
                  <>
                    <PlayerAvatar name={player.name} color={color} size={24} />
                    <Text style={styles.cellName} numberOfLines={1}>
                      {player.name.split(' ')[0]}
                    </Text>
                    {cellRole ? (
                      <View style={[styles.roleBadge, { borderColor: `${color}55`, backgroundColor: `${color}18` }]}>
                        <Text style={[styles.roleBadgeText, { color }]}>
                          {cellRole}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={styles.cellPos}>P{pos}</Text>
                  </>
                ) : (
                  <Text style={[
                    styles.cellEmpty,
                    isTarget && { color: COLORS.green },
                  ]}>
                    {slotRole ? `${slotRole} · Z${pos}` : `P${pos}`}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.baseline} />
        <Text style={styles.longPressHint}>Appui long sur un joueur → le retirer du terrain</Text>
      </View>

      {/* ── Postes tactiques (6x6 uniquement — en 4x4 le poste découle de la case) ── */}
      {!fixedRoles && (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>
          POSTES TACTIQUES{'  ·  '}
          {roleValidation.valid
            ? <Text style={{ color: COLORS.green }}>✓ complet</Text>
            : <Text style={{ color: COLORS.redLight }}>
                manque : {roleValidation.missing.join(' · ')}
              </Text>
          }
        </Text>

        {/* Joueurs actuellement sur le terrain */}
        {courtPlayerIds.map(id => {
          const player     = matchPlayers.find(p => p.id === id);
          if (!player) return null;
          const activeRole = tacticalRoles[id] as FieldRole | undefined;
          const color      = getPositionColor(activeRole ?? '');

          return (
            <View key={id} style={styles.roleRow}>
              <PlayerAvatar name={player.name} color={color} size={28} />
              <Text style={styles.roleName} numberOfLines={1}>
                {player.name.split(' ')[0]}{' '}
                <Text style={styles.roleNumero}>#{player.numero}</Text>
              </Text>
              <View style={styles.roleBtns}>
                {FIELD_ROLES.map(role => {
                  const active    = activeRole === role;
                  const roleColor = getPositionColor(role);
                  return (
                    <TouchableOpacity
                      key={role}
                      style={[styles.roleBtn, active && { backgroundColor: `${roleColor}22`, borderColor: `${roleColor}88` }]}
                      onPress={() => selectRole(id, role)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.roleBtnText, active && { color: roleColor, fontWeight: '700' }]}>
                        {role}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}

        {courtPlayerIds.length === 0 && (
          <Text style={styles.rolesEmpty}>
            Place des joueurs sur le terrain pour assigner les rôles
          </Text>
        )}

        {/* Liberos — lecture seule, désignés au roster */}
        {availableLiberoIds.map(lId => {
          const lPlayer = matchPlayers.find(p => p.id === lId);
          if (!lPlayer) return null;
          return (
            <View key={lId} style={styles.roleRowLibero}>
              <View style={styles.roleRow}>
                <PlayerAvatar name={lPlayer.name} color={getPositionColor('Libero')} size={28} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleName} numberOfLines={1}>
                    {lPlayer.name.split(' ')[0]}{' '}
                    <Text style={styles.roleNumero}>#{lPlayer.numero}</Text>
                  </Text>
                </View>
                <View style={[styles.roleChip, styles.roleChipLibero]}>
                  <Text style={[styles.roleChipText, styles.roleChipLiberoText]}>Libero</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
      )}

      {/* ── Banc disponible ── */}
      {benchPlayers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            BANC DISPONIBLE{'  ·  '}
            <Text style={{ color: selectedBenchId !== null ? COLORS.green : COLORS.textDark }}>
              {selectedBenchId !== null
                ? 'tap une case du terrain pour placer'
                : 'tap pour sélectionner'}
            </Text>
          </Text>

          {benchPlayers.map(player => {
            const color = getPositionColor(tacticalRoles[player.id] ?? '');
            const isChosen = selectedBenchId === player.id;
            return (
              <TouchableOpacity
                key={player.id}
                style={[
                  styles.benchRow,
                  isChosen && { backgroundColor: `${COLORS.green}14`, borderColor: `${COLORS.green}55` },
                  !isChosen && { backgroundColor: COLORS.bgInput, borderColor: COLORS.border },
                ]}
                onPress={() => handleBenchTap(player.id)}
                activeOpacity={0.7}
              >
                <PlayerAvatar
                  name={player.name}
                  color={isChosen ? COLORS.green : color}
                  size={32}
                />
                <View style={styles.benchInfo}>
                  <Text style={[styles.benchName, isChosen && { color: COLORS.textPrimary }]}>
                    {player.name}{' '}
                    <Text style={styles.benchNumero}>#{player.numero}</Text>
                  </Text>
                  {tacticalRoles[player.id] ? (
                    <Text style={[styles.benchRole, { color }]}>
                      {tacticalRoles[player.id]}
                    </Text>
                  ) : null}
                </View>
                {isChosen ? (
                  <View style={styles.benchSelectedBadge}>
                    <Text style={styles.benchSelectedText}>prêt →</Text>
                  </View>
                ) : (
                  <View style={styles.benchBadge}>
                    <Text style={styles.benchBadgeText}>banc</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* ── Bouton démarrer ── */}
      <TouchableOpacity
        style={[styles.confirmBtn, !canStart && styles.confirmBtnDisabled]}
        onPress={canStart ? handleConfirm : undefined}
        activeOpacity={canStart ? 0.8 : 1}
      >
        <Text style={styles.confirmBtnText}>
          {canStart
            ? `Démarrer le Set ${setNum} →`
            : courtCount < cfg.courtSize
            ? `${courtCount}/${cfg.courtSize} joueurs placés`
            : `Postes incomplets`}
        </Text>
      </TouchableOpacity>

      <View style={{ height: SPACING.xxl * 2 }} />
    </ScrollView>
  );
};

export default SetSetupScreen;
