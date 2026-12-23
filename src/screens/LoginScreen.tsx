import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { validateCredentials } from '../data/authValidation';
import AuthForm, { AuthField, PasswordField } from '../components/AuthForm';

type Props = {
  onSwitchToRegister: () => void;
};

export default function LoginScreen({ onSwitchToRegister }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(): Promise<void> {
    if (!email.trim() || !password.trim()) {
      setError('Email et mot de passe requis');
      return;
    }
    const invalid = validateCredentials(email, password);
    setError(invalid);
    if (invalid) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      subtitle="Connexion"
      error={error}
      loading={loading}
      submitLabel="Se connecter"
      onSubmit={handleLogin}
      switchPrompt="Pas encore de compte ?"
      switchLabel="Créer un compte"
      onSwitch={onSwitchToRegister}
    >
      <AuthField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="exemple@email.com"
      />
      <PasswordField value={password} onChangeText={setPassword} autoComplete="current-password" />
    </AuthForm>
  );
}
