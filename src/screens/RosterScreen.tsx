import React, { useState, useCallback, useMemo, memo } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, ListRenderItemInfo,
} from 'react-native';
import { useMatch } from '../context/MatchContext';
import { useTeam } from '../context/TeamContext';
import type { Player } from '../data/players';
import { FORMAT_CONFIG } from '../data/matchFormat';
import { styles } from './RosterScreen.styles';
import { COLORS, SPACING, getPlayerColor } from '../constants/theme';
import PlayerAvatar from '../components/PlayerAvatar';

type PlayerState = 'none' | 'terrain' | 'banc' | 'libero';

type PlayerRowProps = {
  player: Player;
  state: PlayerState;
  canAddTerrain: boolean;
  canAddLibero: boolean;
  liberoLocked: boolean;
  showLibero: boolean;
  onSelect: (id: number, next: PlayerState) => void;
};

const PlayerRow = memo(({ player, state, canAddTerrain, canAddLibero, liberoLocked, showLibero, onSelect }: PlayerRowProps) => {
  const color     = getPlayerColor(player.id);
  const isTerrain = state === 'terrain';
  const isBanc    = state === 'banc';
  const isLibero  = state === 'libero';

  // After validation: all locked. Before: can add up to 2, remove freely
  const liberoDisabled = liberoLocked;

  const rowStyle = isTerrain
    ? { backgroundColor: `${color}12`, borderColor: `${color}44` }
    : isLibero
    ? { backgroundColor: `${COLORS.yellow}0e`, borderColor: `${COLORS.yellow}33` }
    : isBanc
    ? { backgroundColor: `${COLORS.textMuted}08`, borderColor: COLORS.border }
    : { backgroundColor: COLORS.bgInput, borderColor: COLORS.border };

  return (
    <View style={[styles.playerRow, rowStyle]}>
      <PlayerAvatar
        name={player.name}
        color={state !== 'none' ? color : COLORS.textDark}
        size={34}
      />
      <View style={styles.playerInfo}>
        <Text style={[styles.playerName, state !== 'none' && styles.playerNameActive]}>
          {player.name}{' '}
          <Text style={styles.playerNumero}>#{player.numero}</Text>
        </Text>
      </View>

      <View style={styles.btnGroup}>
        <TouchableOpacity
          style={[styles.stateBtn, isTerrain && styles.stateBtnTerrain]}
          onPress={() => onSelect(player.id, isTerrain ? 'none' : 'terrain')}
          disabled={!isTerrain && !canAddTerrain}
          activeOpacity={0.7}
        >
          <Text style={[styles.stateBtnText, isTerrain && { color: color, fontWeight: '600' }]}>
            Terrain
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.stateBtn, isBanc && styles.stateBtnBanc]}
          onPress={() => onSelect(player.id, isBanc ? 'none' : 'banc')}
          activeOpacity={0.7}
        >
          <Text style={[styles.stateBtnText, isBanc && styles.stateBtnTextBanc]}>Banc</Text>
        </TouchableOpacity>

        {showLibero && (
          <TouchableOpacity
            style={[styles.stateBtn, isLibero && styles.stateBtnLibero, liberoDisabled && styles.stateBtnLocked]}
            onPress={() => onSelect(player.id, isLibero ? 'none' : 'libero')}
            disabled={liberoDisabled || (!isLibero && !canAddLibero)}
            activeOpacity={0.7}
          >
            <Text style={[styles.stateBtnText, isLibero && styles.stateBtnTextLibero]}>Libero</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

type Props = { onClose?: () => void };

const RosterScreen = ({ onClose }: Props) => {
  const { state: matchState, actions: matchActions } = useMatch();
  const { state: teamState, actions: teamActions }   = useTeam();
  const { rosterValidated } = matchState;

  const apiPlayers: Player[] = teamState.selectedTeam?.players ?? [];

  const [playerStates, setPlayerStates] = useState<Record<number, PlayerState>>(() => {
    const init: Record<number, PlayerState> = {};
    apiPlayers.forEach(p => { init[p.id] = 'none'; });
    return init;
  });

  const terrainIds = useMemo(
    () => Object.entries(playerStates).filter(([, s]) => s === 'terrain').map(([id]) => Number(id)),
    [playerStates],
  );
  const benchIds = useMemo(
    () => Object.entries(playerStates).filter(([, s]) => s === 'banc').map(([id]) => Number(id)),
    [playerStates],
  );
  const liberoIds = useMemo(
    () => Object.entries(playerStates).filter(([, s]) => s === 'libero').map(([id]) => Number(id)),
    [playerStates],
  );

  const terrainCount = terrainIds.length;
  const liberoCount  = liberoIds.length;
  // Locked once roster confirmed — free changes before that
  const liberoLocked  = rosterValidated;
  const cfg           = FORMAT_CONFIG[matchState.format];
  const canAddLibero  = cfg.libero && !rosterValidated && liberoCount < 2;
  const canValidate   = terrainCount === cfg.courtSize && !rosterValidated;

  const handleSelect = useCallback((id: number, next: PlayerState) => {
    if (rosterValidated) return;
    setPlayerStates(prev => ({ ...prev, [id]: next }));
  }, [rosterValidated]);

  const handleValidate = useCallback(() => {
    matchActions.validateRoster({
      starterIds: terrainIds,
      benchIds,
      liberoIds,
      allPlayers: apiPlayers,
    });
  }, [matchActions, terrainIds, benchIds, liberoIds, apiPlayers]);

  const handleChangeTeam = useCallback(() => {
    matchActions.resetMatch();
    teamActions.clearTeam();
  }, [matchActions, teamActions]);

  const renderPlayer = useCallback(({ item }: ListRenderItemInfo<Player>) => (
    <PlayerRow
      player={item}
      state={playerStates[item.id] ?? 'none'}
      canAddTerrain={!rosterValidated && terrainCount < cfg.courtSize}
      canAddLibero={canAddLibero}
      liberoLocked={liberoLocked}
      showLibero={cfg.libero}
      onSelect={handleSelect}
    />
  ), [playerStates, terrainCount, canAddLibero, liberoLocked, rosterValidated, handleSelect, cfg]);

  const header = (
    <>
      {onClose && (
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={styles.closeBtnText}>← Retour au match</Text>
        </TouchableOpacity>
      )}

      <View style={styles.counter}>
        <Text style={styles.counterText}>
          <Text style={terrainCount === cfg.courtSize ? styles.counterOk : styles.counterWarn}>
            Terrain {terrainCount}/{cfg.courtSize}
          </Text>
          {'  ·  '}
          <Text style={styles.counterNeutral}>Banc {benchIds.length}</Text>
          {cfg.libero && (
            <>
              {'  ·  '}
              <Text style={liberoCount > 0 ? styles.counterLibero : styles.counterNeutral}>
                Libero {liberoCount}/2{liberoLocked ? ' 🔒' : ''}
              </Text>
            </>
          )}
        </Text>
      </View>

      <Text style={styles.sectionLabel}>JOUEURS</Text>
    </>
  );

  const footer = (
    <>
      {canValidate && (
        <TouchableOpacity style={styles.validateBtn} onPress={handleValidate}>
          <Text style={styles.validateBtnText}>Confirmer la sélection →</Text>
        </TouchableOpacity>
      )}

      {rosterValidated && (
        <View style={styles.validatedMsg}>
          <Text style={styles.validatedText}>Équipe validée ✓</Text>
          <TouchableOpacity onPress={matchActions.resetRoster}>
            <Text style={styles.resetText}>Modifier la sélection</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.changeTeamBtn} onPress={handleChangeTeam}>
        <Text style={styles.changeTeamText}>← Changer d'équipe</Text>
      </TouchableOpacity>

      <View style={{ height: SPACING.xxl }} />
    </>
  );

  return (
    <FlatList<Player>
      style={styles.container}
      data={apiPlayers}
      keyExtractor={item => String(item.id)}
      renderItem={renderPlayer}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      ItemSeparatorComponent={() => <View style={{ height: 5 }} />}
      showsVerticalScrollIndicator={false}
    />
  );
};

export default RosterScreen;
