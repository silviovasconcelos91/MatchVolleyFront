import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  message: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  codeBox: {
    alignItems: 'center',
    backgroundColor: COLORS.bgApp,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.xs,
  },
  codeLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  code: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 6,
  },
  url: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  copyBtn: {
    marginTop: SPACING.xs,
    borderWidth: 1,
    borderColor: `${COLORS.blue}55`,
    backgroundColor: `${COLORS.blue}18`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  copyBtnText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.blue,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
  },
  syncText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  hint: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  hintCode: {
    color: COLORS.textSecondary,
  },
  errorText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.red,
    textAlign: 'center',
  },
  busyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  busyText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  btnStart: {
    flex: 2,
    backgroundColor: `${COLORS.green}22`,
    borderWidth: 1,
    borderColor: `${COLORS.green}55`,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
  },
  btnStartText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.greenLight,
    fontWeight: '500',
  },
  btnStop: {
    flex: 2,
    backgroundColor: `${COLORS.red}22`,
    borderWidth: 1,
    borderColor: `${COLORS.red}55`,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.sm + 2,
    alignItems: 'center',
  },
  btnStopText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.redLight,
    fontWeight: '500',
  },
});
