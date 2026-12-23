import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  header: {
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  backBtnText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textMuted,
  },
  errorText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.red,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
  retryBtn: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  retryBtnText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
  },
  listContent: {
    padding: SPACING.xl,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.md,
    marginTop: SPACING.xxl,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  resultBadge: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultWon: {
    backgroundColor: `${COLORS.green}22`,
    borderWidth: 1,
    borderColor: `${COLORS.green}55`,
  },
  resultLost: {
    backgroundColor: `${COLORS.red}22`,
    borderWidth: 1,
    borderColor: `${COLORS.red}55`,
  },
  resultText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
  },
  resultTextWon:  { color: COLORS.green },
  resultTextLost: { color: COLORS.red },
  matchInfo: {
    flex: 1,
    minWidth: 0,
  },
  matchName: {
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  matchMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginTop: 2,
  },
  matchDate: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  locationBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.xs + 1,
    paddingVertical: 1,
  },
  locationHome: {
    backgroundColor: `${COLORS.blue}22`,
    borderColor: `${COLORS.blue}44`,
  },
  locationAway: {
    backgroundColor: `${COLORS.textMuted}18`,
    borderColor: `${COLORS.textMuted}44`,
  },
  locationText: {
    fontSize: FONT_SIZE.xs,
  },
  locationTextHome: { color: COLORS.blue },
  locationTextAway: { color: COLORS.textMuted },
  recordedBy: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: SPACING.sm,
  },
  deleteBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.redLight,
  },
  deleteBtnTextDisabled: {
    color: COLORS.textDark,
  },
  deleteError: {
    fontSize: FONT_SIZE.md,
    color: COLORS.redLight,
    textAlign: 'center',
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  matchScore: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
  matchChevron: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.textDark,
    lineHeight: FONT_SIZE.xl,
  },
});
