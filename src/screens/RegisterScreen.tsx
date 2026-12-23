import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { validateRegistration } from '../data/authValidation';
import AuthForm, { AuthField, PasswordField } from '../components/AuthForm';

type Props = {
  onSwitchToLogin: () => void;
};

export default function RegisterScreen({ onSwitchToLogin }: Props) {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(): Promise<void> {
    if (!email.trim() || !pseudo.trim() || !password.trim()) {
      setError('Tous les champs sont requis');
      return;
    }
    const invalid = validateRegistration(email, pseudo, password);
    setError(invalid);
    if (invalid) return;

    setLoading(true);
    try {
      await register(email.trim(), pseudo.trim(), password);
      onSwitchToLogin();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      subtitle="Créer un compte"
      error={error}
      loading={loading}
      submitLabel="Créer mon compte"
      onSubmit={handleRegister}
      switchPrompt="Déjà un compte ?"
      switchLabel="Se connecter"
      onSwitch={onSwitchToLogin}
    >
      <AuthField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="exemple@email.com"
      />
      <AuthField
        label="Pseudo"
        value={pseudo}
        onChangeText={setPseudo}
        autoComplete="username"
        placeholder="monpseudo"
      />
      <PasswordField value={password} onChangeText={setPassword} autoComplete="new-password" />
    </AuthForm>
  );
}
