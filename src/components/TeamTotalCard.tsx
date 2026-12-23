import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LIVE_ACTIONS } from '../data/liveStats';
import type { LiveActionCategory, LiveActionKey, LiveStatEvent } from '../data/liveStats';
import { COLORS, FONT_SIZE, RADIUS, SPACING } from '../constants/theme';

type Props = {
  events: LiveStatEvent[]; // actions joueur de l'équipe, déjà filtrées (set ou match)
};

// « Attaque » existe en point et en faute : le détail est séparé par catégorie.
const CATEGORIES: { key: LiveActionCategory; label: string; color: string }[] = [
  { key: 'point',   label: 'Points', color: COLORS.green },
  { key: 'fault',   label: 'Fautes', color: COLORS.redLight },
  { key: 'neutral', label: 'Autres', color: COLORS.textSecondary },
];

const TeamTotalCard = ({ events }: Props) => {
  const rows = useMemo(() => {
    const counts = new Map<LiveActionKey, number>();
    for (const e of events) counts.set(e.actionKey, (counts.get(e.actionKey) ?? 0) + 1);

    return CATEGORIES.map(category => {
      const actions = LIVE_ACTIONS
        .filter(a => a.category === category.key)
        .map(a => ({ label: a.label, count: counts.get(a.key) ?? 0 }))
        .filter(a => a.count > 0);
      return {
        ...category,
        total:  actions.reduce((sum, a) => sum + a.count, 0),
        detail: actions.map(a => `${a.label} ${a.count}`).join('  ·  '),
      };
    });
  }, [events]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Total équipe</Text>
      {rows.map(r => (
        <View key={r.key} style={styles.row}>
          <Text style={[styles.label, { color: r.color }]}>{r.label}</Text>
          <Text style={[styles.total, { color: r.color }]}>{r.total}</Text>
          <Text style={styles.detail}>{r.detail}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    gap: SPACING.xs,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.blue,
    borderRadius: RADIUS.md,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: SPACING.sm,
  },
  label: {
    width: 52,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  total: {
    width: 32,
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    textAlign: 'right',
  },
  detail: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
});

export default TeamTotalCard;
