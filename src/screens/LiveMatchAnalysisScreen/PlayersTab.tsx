import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import type { LiveMatchAnalysis } from '../../data/liveStatsAnalysis';
import { COLORS, SPACING } from '../../constants/theme';
import { NeutralActions, StatBar, sumCounts } from './StatBlocks';
import { styles } from './LiveMatchAnalysisScreen.styles';

type PlayersTabProps = { data: LiveMatchAnalysis };

const PlayersTab = ({ data }: PlayersTabProps) => {
  const [expandedPlayer, setExpandedPlayer] = useState<number | null>(null);

  const totalMatchPts = sumCounts(data.globalStats.actions.points);
  const totalMatchFaults = sumCounts(data.globalStats.actions.faults);

  const sorted = useMemo(
    () =>
      [...data.players].sort(
        (a, b) =>
          sumCounts(b.matchStats.actions.points) -
          sumCounts(a.matchStats.actions.points) ||
          a.jersey - b.jersey,
      ),
    [data.players],
  );

  if (sorted.length === 0) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          Aucun joueur enregistré pour ce match.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.tabScroll} showsVerticalScrollIndicator={false}>
      {sorted.map(player => {
        const expanded = expandedPlayer === player.playerId;
        const playerPts = sumCounts(player.matchStats.actions.points);
        const playerFaults = sumCounts(player.matchStats.actions.faults);

        return (
          <View
            key={player.playerId}
            style={[styles.setAccordion, styles.playerCard, expanded && styles.playerCardExpanded]}
          >
            {/* Header : badge + nom + chevron */}
            <TouchableOpacity
              style={[styles.playerAccordionHeader, expanded && styles.playerAccordionHeaderExpanded]}
              onPress={() =>
                setExpandedPlayer(expanded ? null : player.playerId)
              }
              activeOpacity={0.7}
            >
              <View style={styles.playerBadge}>
                <Text style={styles.playerBadgeText}>#{player.jersey}</Text>
              </View>
              <Text style={styles.playerNameText} numberOfLines={1}>
                {player.name}
              </Text>
              <Text style={styles.setChevron}>{expanded ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {/* Stats globales match — toujours visibles */}
            <View style={styles.setContent}>
              <StatBar
                sectionLabel="POINTS MARQUÉS"
                value={playerPts}
                total={totalMatchPts}
                color={COLORS.greenLight}
                items={player.matchStats.actions.points}
              />
              <View style={styles.sectionDivider} />
              <StatBar
                sectionLabel="FAUTES"
                value={playerFaults}
                total={totalMatchFaults}
                color={COLORS.redLight}
                items={player.matchStats.actions.faults}
              />
              <NeutralActions items={player.matchStats.actions.neutral} />
            </View>

            {/* Détail par set — visible uniquement quand expanded */}
            {expanded &&
              player.setStats.map(ss => {
                const setData = data.sets.find(
                  s => s.setNumber === ss.setNumber,
                );
                const setTotalPts = sumCounts(setData?.stats.actions.points ?? []);
                const setTotalFaults = sumCounts(setData?.stats.actions.faults ?? []);
                const setPts = sumCounts(ss.stats.actions.points);
                const setFaults = sumCounts(ss.stats.actions.faults);

                // ── Trajectoires d'attaque ──────────────────────────────
                // Grouper par position joueur → (from→to) → count total.
                // Ignorer les AttackZone sans zone (from/to/playerPosition null).
                const posMap = new Map<
                  number,
                  Map<string, { from: number; to: number; count: number }>
                >();
                for (const a of ss.stats.attacks) {
                  if (a.playerPosition === null || a.from === null || a.to === null) continue;
                  let trajMap = posMap.get(a.playerPosition);
                  if (!trajMap) {
                    trajMap = new Map();
                    posMap.set(a.playerPosition, trajMap);
                  }
                  const key = `${a.from}-${a.to}`;
                  const existing = trajMap.get(key);
                  if (existing) {
                    existing.count += a.count;
                  } else {
                    trajMap.set(key, { from: a.from, to: a.to, count: a.count });
                  }
                }
                const attackGroups = [...posMap.entries()]
                  .sort(([a], [b]) => a - b)
                  .map(([pos, trajMap]) => ({
                    pos,
                    trajs: [...trajMap.values()].sort((a, b) => b.count - a.count),
                  }));

                // ── Aces par zone ───────────────────────────────────────
                const totalSetAces = sumCounts(ss.stats.acesByZone);
                const sortedAces = [...ss.stats.acesByZone].sort(
                  (a, b) => b.count - a.count,
                );

                return (
                  <View key={ss.setNumber} style={styles.setExpandedSection}>
                    <Text style={[styles.setLabel, styles.playerSetLabel]}>
                      SET {ss.setNumber} · #{player.jersey} {player.name}
                    </Text>
                    <StatBar
                      sectionLabel="POINTS MARQUÉS"
                      value={setPts}
                      total={setTotalPts}
                      color={COLORS.greenLight}
                      items={ss.stats.actions.points}
                    />
                    <View style={styles.sectionDivider} />
                    <StatBar
                      sectionLabel="FAUTES"
                      value={setFaults}
                      total={setTotalFaults}
                      color={COLORS.redLight}
                      items={ss.stats.actions.faults}
                    />
                    <NeutralActions items={ss.stats.actions.neutral} />

                    {/* ── Trajectoires d'attaque ── */}
                    {attackGroups.length > 0 && (
                      <>
                        <View style={styles.sectionDivider} />
                        <View style={styles.statSection}>
                          <Text style={styles.statSectionLabel}>
                            TRAJECTOIRES D'ATTAQUE
                          </Text>
                          {attackGroups.map(({ pos, trajs }) => (
                            <View key={pos} style={styles.attackTrajectoryRow}>
                              <Text style={styles.attackPosLabel}>P{pos} :</Text>
                              <Text style={styles.attackTrajList}>
                                {trajs
                                  .map(t => `Z${t.from}→Z${t.to} (${t.count})`)
                                  .join('  ')}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </>
                    )}

                    {/* ── Aces par zone ── */}
                    {sortedAces.length > 0 && (
                      <>
                        <View style={styles.sectionDivider} />
                        <View style={styles.statSection}>
                          <Text style={styles.statSectionLabel}>
                            ACES PAR ZONE
                          </Text>
                          {sortedAces.map(az => {
                            const pct =
                              totalSetAces > 0
                                ? Math.round((az.count / totalSetAces) * 100)
                                : 0;
                            return (
                              <View key={az.zone} style={styles.trajRow}>
                                <Text style={styles.trajRowLabel}>
                                  Zone {az.zone}
                                </Text>
                                <View style={styles.bar}>
                                  <View
                                    style={[
                                      styles.barFillYellow,
                                      { width: `${pct}%` },
                                    ]}
                                  />
                                </View>
                                <Text style={styles.trajRowVal}>
                                  {pct}% ({az.count})
                                </Text>
                              </View>
                            );
                          })}
                        </View>
                      </>
                    )}
                  </View>
                );
              })}
          </View>
        );
      })}
      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
  );
};

export default PlayersTab;
