import { StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

export const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { fontSize: FONT_SIZE.sm, color: COLORS.blue, marginBottom: SPACING.xs },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: FONT_SIZE.xl, fontWeight: '600', color: COLORS.textPrimary },

  validateBtn: {
    backgroundColor: COLORS.blue,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  validateBtnDisabled: { backgroundColor: COLORS.border },
  validateBtnText: { fontSize: FONT_SIZE.md, color: COLORS.onAccent, fontWeight: '500' },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm + 2 },
  tabItemActive: { borderBottomWidth: 2, borderBottomColor: COLORS.blue },
  tabLabel: { fontSize: FONT_SIZE.md, color: COLORS.textMuted },
  tabLabelActive: { color: COLORS.blue, fontWeight: '500' },

  errorBox: {
    marginHorizontal: SPACING.xl, marginTop: SPACING.sm,
    backgroundColor: `${COLORS.red}18`, borderWidth: 1,
    borderColor: `${COLORS.red}44`, borderRadius: RADIUS.md, padding: SPACING.sm,
  },
  errorText: { fontSize: FONT_SIZE.sm, color: COLORS.redLight },

  content: { flex: 1, paddingHorizontal: SPACING.xl, paddingTop: SPACING.md },

  sectionLabel: {
    fontSize: FONT_SIZE.xs, color: COLORS.textMuted, letterSpacing: 1,
    marginBottom: SPACING.sm,
  },

  // Diff banner
  diffBanner: {
    flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md,
    padding: SPACING.sm, backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border,
  },
  diffAdd:    { fontSize: FONT_SIZE.sm, color: COLORS.greenLight, fontWeight: '500' },
  diffRemove: { fontSize: FONT_SIZE.sm, color: COLORS.redLight,   fontWeight: '500' },

  // Roster checklist
  rosterRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  rosterRowAdded:   { backgroundColor: `${COLORS.green}0e` },
  rosterRowRemoved: { backgroundColor: `${COLORS.red}0e` },
  checkbox: {
    width: 22, height: 22, borderRadius: 4, borderWidth: 1.5,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.blue, borderColor: COLORS.blue },
  checkmark: { fontSize: 13, color: COLORS.onAccent, fontWeight: '700' },
  rosterInfo: { flex: 1 },
  rosterName: { fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.textPrimary },
  rosterNameOff: { color: COLORS.textMuted },
  rosterMeta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: 2 },
  rosterNumero: { fontSize: FONT_SIZE.sm, color: COLORS.textDark },
  otherTeamBadge: { borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 5, paddingVertical: 1 },
  otherTeamText: { fontSize: FONT_SIZE.xs, fontWeight: '500' },

  addBtn: {
    backgroundColor: COLORS.blue + '18', borderWidth: 1, borderColor: COLORS.blue + '44',
    borderRadius: RADIUS.md, paddingVertical: SPACING.sm, alignItems: 'center', marginBottom: SPACING.md,
  },
  addBtnText: { fontSize: FONT_SIZE.md, color: COLORS.blue, fontWeight: '500' },

  teamsLoader: { marginVertical: SPACING.md },
  noTeamCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, borderWidth: 1,
    borderColor: COLORS.border, padding: SPACING.lg, marginBottom: SPACING.md,
  },
  noTeamText: {
    fontSize: FONT_SIZE.md, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.md,
  },

  formCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, borderWidth: 1,
    borderColor: COLORS.border, padding: SPACING.lg, marginBottom: SPACING.md,
  },
  formTitle: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.textPrimary, marginBottom: SPACING.md },
  fieldLabel: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, marginBottom: SPACING.xs, marginTop: SPACING.sm },
  input: {
    backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 2,
    fontSize: FONT_SIZE.md, color: COLORS.textPrimary,
  },
  roleChips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginTop: SPACING.xs },
  roleChip: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bgInput,
  },
  roleChipActive: {
    borderColor: COLORS.yellow + '88',
    backgroundColor: COLORS.yellow + '22',
  },
  roleChipText: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  roleChipTextActive: { color: COLORS.yellow, fontWeight: '600' },

  roleBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderColor: COLORS.yellow + '55',
    backgroundColor: COLORS.yellow + '18',
  },
  roleBadgeText: { fontSize: FONT_SIZE.xs, color: COLORS.yellow, fontWeight: '500' },

  teamChips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  teamChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: SPACING.sm, paddingVertical: 4,
    borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.bgInput,
  },
  teamChipActive: { borderColor: COLORS.blue + '66', backgroundColor: COLORS.blue + '18' },
  teamDot: { width: 8, height: 8, borderRadius: 4 },
  teamChipText: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted },
  teamChipTextActive: { color: COLORS.blue, fontWeight: '500' },

  colorPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginTop: SPACING.xs },
  colorChip: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  colorChipSelected: { borderColor: COLORS.textPrimary },

  formActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
  cancelBtn: {
    flex: 1, backgroundColor: COLORS.bgInput, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingVertical: SPACING.sm, alignItems: 'center',
  },
  cancelBtnText: { fontSize: FONT_SIZE.md, color: COLORS.textMuted },
  saveBtn: { flex: 2, backgroundColor: COLORS.blue, borderRadius: RADIUS.md, paddingVertical: SPACING.sm, alignItems: 'center' },
  saveBtnDisabled: { backgroundColor: COLORS.border },
  saveBtnText: { fontSize: FONT_SIZE.md, color: COLORS.onAccent, fontWeight: '500' },

  emptyText: { fontSize: FONT_SIZE.md, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.xl },

  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  playerInfo: { flex: 1, minWidth: 0 },
  playerName: { fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.textPrimary },
  playerMeta: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginTop: 2 },
  playerNumero: { fontSize: FONT_SIZE.sm, color: COLORS.textDark },
  teamBadge: { borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: 5, paddingVertical: 1 },
  teamBadgeText: { fontSize: FONT_SIZE.xs, fontWeight: '500' },
  editBtn: { padding: SPACING.xs },
  editBtnText: { fontSize: FONT_SIZE.lg, color: COLORS.textMuted },
  deleteBtn: { padding: SPACING.xs },
  deleteBtnText: { fontSize: FONT_SIZE.md, color: COLORS.redLight, fontWeight: '600' },

  teamRow: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  teamLogo: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  teamLogoLetter: { fontSize: FONT_SIZE.lg, fontWeight: '700' },
  teamInfo: { flex: 1 },
  teamName: { fontSize: FONT_SIZE.md, fontWeight: '500', color: COLORS.textPrimary },
  teamCity: { fontSize: FONT_SIZE.sm, color: COLORS.textMuted, marginTop: 2 },
  teamChevron: { fontSize: FONT_SIZE.lg, color: COLORS.textMuted },
});
