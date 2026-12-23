import React from 'react';
import { View, Text } from 'react-native';
import type { ActionCount } from '../../data/liveStatsAnalysis';
import { COLORS } from '../../constants/theme';
import { styles } from './LiveMatchAnalysisScreen.styles';

export const sumCounts = (items: { count: number }[]): number =>
  items.reduce((total, item) => total + item.count, 0);

type ChipProps = { label: string; count: number; color: string };
const Chip = ({ label, count, color }: ChipProps) => (
  <View style={[styles.chip, { backgroundColor: `${color}18`, borderColor: `${color}33` }]}>
    <Text style={[styles.chipCount, { color }]}>{count}</Text>
    <Text style={styles.chipLabel}>{label}</Text>
  </View>
);

type StatBarProps = {
  sectionLabel: string;
  value: number;
  total: number;
  color: string;
  items: ActionCount[];
};
export const StatBar = ({ sectionLabel, value, total, color, items }: StatBarProps) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <View style={styles.statSection}>
      <View style={styles.statHeaderRow}>
        <Text style={styles.statSectionLabel}>{sectionLabel}</Text>
        <Text style={[styles.statRatio, { color }]}>{value} / {total}</Text>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      {items.length > 0 ? (
        <View style={styles.chipsRow}>
          {items.map(a => (
            <Chip key={a.key} label={a.label} count={a.count} color={color} />
          ))}
        </View>
      ) : (
        <Text style={styles.emptySection}>Aucune action enregistrée</Text>
      )}
    </View>
  );
};

// Rien n'est rendu s'il n'y a aucune action neutre.
export const NeutralActions = ({ items }: { items: ActionCount[] }) => {
  if (items.length === 0) return null;
  return (
    <>
      <View style={styles.sectionDivider} />
      <View style={styles.statSection}>
        <Text style={styles.statSectionLabel}>ACTIONS NEUTRES</Text>
        <View style={[styles.chipsRow, styles.neutralChips]}>
          {items.map(a => (
            <Chip key={a.key} label={a.label} count={a.count} color={COLORS.textSecondary} />
          ))}
        </View>
      </View>
    </>
  );
};

type OppTileProps = { label: string; value: number; color: string };
const OppTile = ({ label, value, color }: OppTileProps) => (
  <View style={[styles.oppTile, { borderColor: `${color}33`, backgroundColor: `${color}11` }]}>
    <Text style={[styles.oppTileValue, { color }]}>{value}</Text>
    <Text style={styles.oppTileLabel}>{label}</Text>
  </View>
);

type OpponentTilesProps = { points: number; faults: number; inset?: boolean };
export const OpponentTiles = ({ points, faults, inset = false }: OpponentTilesProps) => (
  <View style={[styles.oppCard, inset && styles.oppCardInset]}>
    <OppTile label="Points marqués" value={points} color={COLORS.yellow} />
    <OppTile label="Fautes" value={faults} color={COLORS.textSecondary} />
  </View>
);
