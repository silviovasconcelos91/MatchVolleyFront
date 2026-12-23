import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },

  // Ligne numéro de set + badge sets
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  setLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  setsBadge: {
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  setsBadgeText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  resetBtn: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 3,
  },
  resetBtnText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textDark,
  },
  rosterBtn: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 3,
  },
  rosterBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },

  liveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  liveBtnActive: {
    borderColor: `${COLORS.green}55`,
    backgroundColor: `${COLORS.green}18`,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.full,
  },
  liveBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  liveBtnTextActive: {
    color: COLORS.greenLight,
    fontWeight: '600',
  },

  endBtn: {
    backgroundColor: `${COLORS.red}18`,
    borderWidth: 1,
    borderColor: `${COLORS.red}40`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  endBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.redLight,
  },

  // Scores
  scoresRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.xxl + SPACING.sm,
    marginBottom: SPACING.xs,
  },
  teamBlock: {
    alignItems: 'center',
  },
  scorePressedFeedback: {
    opacity: 0.5,
  },
  teamLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: 1,
  },
  scoreHome: {
    fontSize: 36,
    fontWeight: '500',
    color: COLORS.scoreHome,
    lineHeight: 36 * 1.1,
  },
  scoreAway: {
    fontSize: 36,
    fontWeight: '500',
    color: COLORS.scoreAway,
    lineHeight: 36 * 1.1,
  },
  dash: {
    fontSize: 20,
    color: COLORS.border,
  },

  undoRow: {
    alignSelf: 'flex-end',
    paddingVertical: 1,
    paddingHorizontal: SPACING.xs,
    marginBottom: 0,
  },
  undoText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textDark,
  },
  undoDisabled: {
    opacity: 0.3,
  },

});
