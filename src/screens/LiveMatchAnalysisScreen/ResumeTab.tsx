import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import type { LiveMatchAnalysis } from '../../data/liveStatsAnalysis';
import { COLORS, SPACING } from '../../constants/theme';
import { NeutralActions, OpponentTiles, StatBar, sumCounts } from './StatBlocks';
import { styles } from './LiveMatchAnalysisScreen.styles';

type ResumeTabProps = { data: LiveMatchAnalysis };
const ResumeTab = ({ data }: ResumeTabProps) => {
  const { globalStats, sets } = data;

  const setsWonMine   = sets.filter(s => s.wonBy === 'mine').length;
  const setsWonOpp    = sets.filter(s => s.wonBy === 'opp').length;
  const totalMyScore  = sets.reduce((a, s) => a + s.myScore, 0);
  const totalOppScore = sets.reduce((a, s) => a + s.oppScore, 0);
  const playerPoints  = sumCounts(globalStats.actions.points);
  const teamFaults    = sumCounts(globalStats.actions.faults);
  const oppActual     = Math.max(0, totalOppScore - teamFaults);
  const oppFaults     = Math.max(0, totalMyScore - playerPoints);
  const isWin         = setsWonMine > setsWonOpp;

  return (
    <ScrollView style={styles.tabScroll} showsVerticalScrollIndicator={false}>

      {/* Zone 1 : Score global */}
      <View style={styles.scoreCard}>
        <View style={[styles.resultBadge, isWin ? styles.resultBadgeWin : styles.resultBadgeLoss]}>
          <Text style={[styles.resultBadgeText, isWin ? styles.resultBadgeTextWin : styles.resultBadgeTextLoss]}>
            {isWin ? 'VICTOIRE' : 'DÉFAITE'}
          </Text>
        </View>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreMain}>{setsWonMine}</Text>
          <Text style={styles.scoreSep}> – </Text>
          <Text style={styles.scoreMain}>{setsWonOpp}</Text>
          <Text style={styles.scoreUnit}>sets</Text>
        </View>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreSecondary}>{totalMyScore}</Text>
          <Text style={styles.scoreSepSecondary}> – </Text>
          <Text style={styles.scoreSecondary}>{totalOppScore}</Text>
          <Text style={styles.scoreUnitSecondary}>pts</Text>
        </View>
      </View>

      {/* Zone 2 : Mon équipe */}
      <Text style={styles.cardLabel}>MON ÉQUIPE</Text>
      <View style={styles.teamCard}>

        <StatBar
          sectionLabel="POINTS MARQUÉS"
          value={playerPoints}
          total={totalMyScore}
          color={COLORS.greenLight}
          items={globalStats.actions.points}
        />

        <View style={styles.sectionDivider} />

        <StatBar
          sectionLabel="FAUTES"
          value={teamFaults}
          total={totalOppScore}
          color={COLORS.redLight}
          items={globalStats.actions.faults}
        />

        <NeutralActions items={globalStats.actions.neutral} />
      </View>

      {/* Zone 3 : Adversaire */}
      <Text style={styles.cardLabel}>ADVERSAIRE</Text>
      <OpponentTiles points={oppActual} faults={oppFaults} />

      <View style={{ height: SPACING.xxl }} />
    </ScrollView>
  );
};

export default ResumeTab;
