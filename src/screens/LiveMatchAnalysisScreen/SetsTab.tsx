import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import type { LiveMatchAnalysis, SetTimeout } from '../../data/liveStatsAnalysis';
import { COLORS, SPACING } from '../../constants/theme';
import SetGraph from '../../components/SetGraph';
import { markerColor } from '../../components/PointsCurve';
import { NeutralActions, OpponentTiles, StatBar, sumCounts } from './StatBlocks';
import { styles } from './LiveMatchAnalysisScreen.styles';

// Ligne « Temps mort » du journal du set (couleur = repère du graphe).
const TimeoutJournalRow = React.memo(({ timeout }: { timeout: SetTimeout }) => {
  const color = markerColor(timeout.team);
  return (
    <View style={[styles.journalRow, { borderLeftWidth: 3, borderLeftColor: color }]}>
      <Text style={styles.journalScore}>{timeout.myScore}–{timeout.oppScore}</Text>
      <Text style={[styles.journalAction, { color }]}>⏱ Temps mort</Text>
      <Text style={styles.journalPlayer} numberOfLines={1}>
        {timeout.team === 'mine' ? 'Mon équipe' : 'Adversaire'}
      </Text>
    </View>
  );
});

const LIVE_ACTION_LABELS: Record<string, string> = {
  attack_pt:    'Attaque',
  ace:          'Ace',
  block_pt:     'Contre',
  relance_pt:   'Relance',
  attack_fault: 'Faute attaque',
  serve_fault:  'Faute service',
  recv_fault:   'Err. réception',
  fault:        'Faute',
  good_recv:    'Bonne récept.',
  bad_recv:     'Mauvaise récept.',
  block_touch:  'Contre touché',
  serve_in:     'Service réussi',
  attack_no_pt: 'Attaque (sans pt)',
};

type SetsTabProps = { data: LiveMatchAnalysis };
const SetsTab = ({ data }: SetsTabProps) => {
  const [expandedSet, setExpandedSet] = useState<number | null>(null);

  const { playerNameMap, jerseyMap } = useMemo(() => {
    const playerNameMap = new Map<number, string>();
    const jerseyMap     = new Map<number, number>();
    data.players.forEach(p => {
      playerNameMap.set(p.playerId, p.name);
      jerseyMap.set(p.playerId, p.jersey);
    });
    return { playerNameMap, jerseyMap };
  }, [data.players]);

  return (
    <ScrollView style={styles.tabScroll} showsVerticalScrollIndicator={false}>
      {data.sets.map(set => {
        const expanded  = expandedSet === set.setNumber;
        const won       = set.wonBy === 'mine';
        const scoreColor = won ? COLORS.greenLight : COLORS.redLight;

        const playerPoints = sumCounts(set.stats.actions.points);
        const teamFaults   = sumCounts(set.stats.actions.faults);
        const oppActual    = Math.max(0, set.oppScore - teamFaults);
        const oppFaults    = Math.max(0, set.myScore - playerPoints);

        return (
          <View key={set.setNumber} style={styles.setAccordion}>
            <TouchableOpacity
              style={styles.setHeader}
              onPress={() => setExpandedSet(expanded ? null : set.setNumber)}
              activeOpacity={0.7}
            >
              <Text style={styles.setTitle}>Set {set.setNumber}</Text>
              <Text style={[styles.setScore, { color: scoreColor }]}>
                {set.myScore} – {set.oppScore}
              </Text>
              <Text style={styles.setChevron}>{expanded ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {expanded && (
              <View style={styles.setContent}>

                {/* Stats par set */}
                <StatBar
                  sectionLabel="POINTS MARQUÉS"
                  value={playerPoints}
                  total={set.myScore}
                  color={COLORS.greenLight}
                  items={set.stats.actions.points}
                />
                <View style={styles.sectionDivider} />
                <StatBar
                  sectionLabel="FAUTES"
                  value={teamFaults}
                  total={set.oppScore}
                  color={COLORS.redLight}
                  items={set.stats.actions.faults}
                />
                <NeutralActions items={set.stats.actions.neutral} />

                {/* Adversaire par set */}
                <View style={styles.setAdversaireHeader}>
                  <Text style={styles.timelineLabel}>ADVERSAIRE</Text>
                </View>
                <OpponentTiles points={oppActual} faults={oppFaults} inset />

                {/* Timeline */}
                {set.timeline.length > 0 && (
                  <View style={styles.timelineSection}>
                    <Text style={styles.timelineLabel}>ÉVOLUTION DU SCORE</Text>
                    <SetGraph
                      timeline={set.timeline}
                      finalMyScore={set.myScore}
                      finalOppScore={set.oppScore}
                      timeouts={set.timeouts}
                      startScore={set.startScore}
                    />

                    <Text style={[styles.timelineLabel, { marginTop: SPACING.md }]}>JOURNAL DU SET</Text>
                    {set.timeline.map((entry, i) => {
                      // Temps morts placés avant ce point (après timeline[i - 1]).
                      const timeoutsBefore = (set.timeouts ?? []).filter(t => t.afterPoint === i);
                      const isMine      = entry.playerId !== null;
                      const scored      = i === 0
                        ? entry.myScore > (set.startScore?.myScore ?? 0)
                        : entry.myScore > set.timeline[i - 1].myScore;
                      const playerName  = entry.playerId !== null
                        ? (playerNameMap.get(entry.playerId) ?? `#${entry.playerId}`)
                        : 'Adversaire';
                      const jersey      = entry.playerId !== null
                        ? jerseyMap.get(entry.playerId)
                        : undefined;
                      const actionLabel = LIVE_ACTION_LABELS[entry.action] ?? entry.action;
                      const borderColor = scored ? COLORS.green : COLORS.red;
                      return (
                        <React.Fragment key={i}>
                        {timeoutsBefore.map((t, ti) => (
                          <TimeoutJournalRow key={`tm${ti}`} timeout={t} />
                        ))}
                        <View
                          style={[
                            styles.journalRow,
                            isMine ? styles.journalRowMine : styles.journalRowOpp,
                            { borderLeftWidth: 3, borderLeftColor: borderColor },
                          ]}
                        >
                          <View style={[
                            styles.jerseyBadge,
                            { borderColor: isMine ? `${COLORS.blue}55` : `${COLORS.textMuted}44`,
                              backgroundColor: isMine ? `${COLORS.blue}18` : `${COLORS.bgInput}` },
                          ]}>
                            <Text style={[styles.jerseyBadgeText, { color: isMine ? COLORS.blue : COLORS.textMuted }]}>
                              {jersey !== undefined ? `#${jersey}` : 'Adv'}
                            </Text>
                          </View>
                          <Text style={styles.journalScore}>{entry.myScore}–{entry.oppScore}</Text>
                          <Text style={[styles.journalAction, { color: scored ? COLORS.textPrimary : COLORS.textMuted }]}>
                            {actionLabel}
                          </Text>
                          <Text style={styles.journalPlayer} numberOfLines={1}>{playerName}</Text>
                        </View>
                        </React.Fragment>
                      );
                    })}
                    {/* Temps morts après le dernier point */}
                    {(set.timeouts ?? [])
                      .filter(t => t.afterPoint >= set.timeline.length)
                      .map((t, ti) => <TimeoutJournalRow key={`tm-end${ti}`} timeout={t} />)}
                  </View>
                )}
              </View>
            )}
          </View>
        );
      })}
      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
  );
};

export default SetsTab;
