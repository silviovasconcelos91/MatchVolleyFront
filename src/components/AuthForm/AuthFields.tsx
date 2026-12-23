import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import type { TextInputProps } from 'react-native';
import { COLORS } from '../../constants/theme';
import { styles } from './AuthForm.styles';

type AuthFieldProps = TextInputProps & { label: string };

export const AuthField = ({ label, ...inputProps }: AuthFieldProps) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      autoCapitalize="none"
      autoCorrect={false}
      placeholderTextColor={COLORS.textMuted}
      {...inputProps}
    />
  </View>
);

type PasswordFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  // Tells password managers whether to fill or to generate a password.
  autoComplete: 'current-password' | 'new-password';
};

export const PasswordField = ({ value, onChangeText, autoComplete }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>Mot de passe</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.inputFlex}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={autoComplete}
          placeholder="••••••••"
          placeholderTextColor={COLORS.textMuted}
        />
        <TouchableOpacity onPress={() => setVisible(v => !v)} style={styles.toggleBtn}>
          <Text style={styles.toggleText}>{visible ? 'Cacher' : 'Voir'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
