// ─────────────────────────────────────────────
//  ONGLET : BLOC-NOTES DU MATCH
//
//  Texte libre (joueurs faibles, remarques…), conservé dans MatchContext
//  pendant le match et effacé à sa fin (RESET_MATCH). Jamais envoyé au backend.
// ─────────────────────────────────────────────

import React from 'react';
import { KeyboardAvoidingView, Platform, TextInput, StyleSheet } from 'react-native';
import { useMatch } from '../context/MatchContext';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';

const LiveNotesTab = () => {
  const { state, actions } = useMatch();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TextInput
        style={styles.input}
        value={state.notes}
        onChangeText={actions.setNotes}
        placeholder="Joueurs faibles, remarques…"
        placeholderTextColor={COLORS.textMuted}
        multiline
        textAlignVertical="top"
        autoCorrect
        autoCapitalize="sentences"
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: SPACING.lg,
    backgroundColor: COLORS.bgApp,
  },
  input: {
    flex: 1,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCard,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZE.xl,
    lineHeight: FONT_SIZE.xl * 1.4,
  },
});

export default LiveNotesTab;
