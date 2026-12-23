import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { CachedMatch } from '../data/matchCache';
import { COLORS, FONT_SIZE, RADIUS, SPACING } from '../constants/theme';

type Props = {
  cached: CachedMatch;
  onResume: () => void;
  onDiscard: () => void;
};

const ResumeMatchCard = ({ cached, onResume, onDiscard }: Props) => {
  const { matchName, setNum, myScore, oppScore } = cached.match;

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.main} onPress={onResume} activeOpacity={0.7}>
        <Text style={styles.icon}>▶</Text>
        <View style={styles.text}>
          <Text style={styles.title}>Reprendre le match</Text>
          <Text style={styles.desc} numberOfLines={1}>
            {matchName} · Set {setNum} · {myScore}–{oppScore}
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.discard} onPress={onDiscard} activeOpacity={0.7}>
        <Text style={styles.discardText}>Abandonner</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: `${COLORS.green}18`,
    borderWidth: 1.5,
    borderColor: COLORS.green,
    borderRadius: RADIUS.lg,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    paddingBottom: SPACING.xs,
  },
  icon: {
    fontSize: FONT_SIZE.xxl,
    color: COLORS.greenLight,
  },
  text: {
    flex: 1,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  desc: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  discard: {
    alignSelf: 'flex-end',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  discardText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.redLight,
  },
});

export default ResumeMatchCard;
