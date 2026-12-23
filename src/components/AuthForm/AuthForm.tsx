import React from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { COLORS } from '../../constants/theme';
import { styles } from './AuthForm.styles';

type Props = {
  subtitle: string;
  error: string | null;
  loading: boolean;
  submitLabel: string;
  onSubmit: () => void;
  switchPrompt: string;
  switchLabel: string;
  onSwitch: () => void;
  children: React.ReactNode;
};

// Shared layout of the login and register screens.
const AuthForm = ({
  subtitle, error, loading, submitLabel, onSubmit, switchPrompt, switchLabel, onSwitch, children,
}: Props) => (
  <KeyboardAvoidingView
    style={styles.container}
    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
  >
    <View style={styles.inner}>
      <Text style={styles.appTitle}>MatchVolley</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>

      {children}

      {error !== null && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>⚠ {error}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={onSubmit}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color={COLORS.onAccent} />
          : <Text style={styles.buttonText}>{submitLabel}</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={onSwitch} style={styles.switchLink}>
        <Text style={styles.switchText}>
          {switchPrompt}{' '}
          <Text style={styles.switchHighlight}>{switchLabel}</Text>
        </Text>
      </TouchableOpacity>
    </View>
  </KeyboardAvoidingView>
);

export default AuthForm;
