import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },

  closeBtn: {
    paddingVertical: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  closeBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.blue,
  },

  counter: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  counterText: {
    fontSize: FONT_SIZE.md,
  },
  counterOk: {
    color: COLORS.greenLight,
    fontWeight: '600',
  },
  counterWarn: {
    color: COLORS.yellow,
    fontWeight: '600',
  },
  counterNeutral: {
    color: COLORS.textMuted,
  },
  counterLibero: {
    color: COLORS.yellow,
    fontWeight: '600',
  },

  sectionLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
  },
  playerInfo: {
    flex: 1,
    minWidth: 0,
  },
  playerName: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  playerNameActive: {
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  playerNumero: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
  },

  btnGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  stateBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
  },
  stateBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
  },
  stateBtnTerrain: {
    borderColor: COLORS.blue + '66',
    backgroundColor: COLORS.blue + '18',
  },
  stateBtnBanc: {
    borderColor: COLORS.textMuted + '44',
    backgroundColor: COLORS.textMuted + '14',
  },
  stateBtnTextBanc: {
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  stateBtnLibero: {
    borderColor: COLORS.yellow + '66',
    backgroundColor: COLORS.yellow + '18',
  },
  stateBtnTextLibero: {
    color: COLORS.yellow,
    fontWeight: '600',
  },
  stateBtnLocked: {
    opacity: 0.3,
  },

  validateBtn: {
    backgroundColor: COLORS.yellow,
    borderRadius: RADIUS.lg,
    padding: 11,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  validateBtnText: {
    color: COLORS.bgApp,
    fontSize: FONT_SIZE.lg,
    fontWeight: '500',
  },

  validatedMsg: {
    backgroundColor: `${COLORS.green}22`,
    borderWidth: 1,
    borderColor: `${COLORS.green}44`,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  validatedText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.greenLight,
    fontWeight: '500',
  },
  resetText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },

  changeTeamBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  changeTeamText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textDecorationLine: 'underline',
  },
});
