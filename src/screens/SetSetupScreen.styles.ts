import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
  },

  // En-tête
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.xs,
  },
  backBtnText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.blue,
  },
  headerSet: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '600',
    color: COLORS.blue,
    letterSpacing: 3,
    marginBottom: SPACING.xs,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '500',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  headerHint: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  serveToggle: {
    marginTop: SPACING.sm,
    alignSelf: 'stretch',
    gap: SPACING.xs,
  },
  serveLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
    textAlign: 'center',
  },
  serveButtons: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  serveBtn: {
    flex: 1,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
    alignItems: 'center',
  },
  serveBtnActive: {
    backgroundColor: `${COLORS.blue}22`,
    borderColor: `${COLORS.blue}66`,
  },
  serveBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
    fontWeight: '500',
  },
  serveBtnActiveText: {
    color: COLORS.blue,
    fontWeight: '600',
  },

  // Section générique
  section: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },

  // Éditeur de terrain
  netRow: {
    position: 'relative',
    marginBottom: SPACING.sm,
  },
  net: {
    height: 3,
    backgroundColor: COLORS.borderLight,
    borderRadius: 2,
  },
  netLabel: {
    position: 'absolute',
    right: 0,
    top: -12,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  cell: {
    width: '31.5%',
    minHeight: 68,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 5,
  },
  cellName: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '500',
    maxWidth: '90%',
  },
  roleBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  roleBadgeText: {
    fontSize: 8,
    fontWeight: '600',
  },
  cellPos: {
    fontSize: 8,
    color: COLORS.textDark,
  },
  cellEmpty: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textDark,
  },
  baseline: {
    height: 2,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    marginTop: 6,
    marginBottom: 4,
  },
  longPressHint: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textDark,
    textAlign: 'center',
    paddingTop: 2,
  },

  // Banc disponible
  benchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    marginBottom: 5,
  },
  benchInfo: {
    flex: 1,
    minWidth: 0,
  },
  benchName: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  benchNumero: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
    fontWeight: '400',
  },
  benchRole: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
    marginTop: 1,
  },
  benchBadge: {
    borderWidth: 1,
    borderColor: `${COLORS.yellow}44`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    backgroundColor: `${COLORS.yellow}11`,
  },
  benchBadgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.yellow,
    fontWeight: '500',
  },
  benchSelectedBadge: {
    borderWidth: 1,
    borderColor: `${COLORS.green}66`,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    backgroundColor: `${COLORS.green}22`,
  },
  benchSelectedText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.green,
    fontWeight: '600',
  },

  // Lignes de rôles tactiques
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xs + 1,
    paddingHorizontal: SPACING.xs,
    flexWrap: 'wrap',
  },
  roleRowLibero: {
    marginTop: 4,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  roleName: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  roleNumero: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
    fontWeight: '400',
  },
  roleBtns: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  roleBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    backgroundColor: COLORS.bgInput,
  },
  roleBtnText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '500',
    color: COLORS.textDark,
  },
  roleChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    minWidth: 64,
    alignItems: 'center',
  },
  roleChipText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  roleChipLibero: {
    backgroundColor: `${COLORS.yellow}22`,
    borderColor: `${COLORS.yellow}55`,
  },
  roleChipLiberoText: {
    color: COLORS.yellow,
  },
  rolesEmpty: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textDark,
    textAlign: 'center',
    paddingVertical: SPACING.sm,
  },

  // Bouton confirmer
  confirmBtn: {
    backgroundColor: COLORS.blue,
    borderRadius: RADIUS.lg,
    padding: 13,
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  confirmBtnDisabled: {
    backgroundColor: COLORS.border,
  },
  confirmBtnText: {
    color: COLORS.onAccent,
    fontSize: FONT_SIZE.xl,
    fontWeight: '500',
  },
});
