import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { canRecordMatches, isSharedTeam } from '../data/teams';
import type { Team } from '../data/teams';
import { COLORS, FONT_SIZE, RADIUS } from '../constants/theme';

type Props = { team: Team };

const SharedTeamBadge = ({ team }: Props) => {
  if (!isSharedTeam(team)) return null;
  return (
    <Text style={styles.badge}>
      {canRecordMatches(team) ? 'Partagée' : 'Partagée · consultation'}
    </Text>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    borderColor: `${COLORS.blue}55`,
    backgroundColor: `${COLORS.blue}18`,
    color: COLORS.blue,
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
  },
});

export default SharedTeamBadge;
