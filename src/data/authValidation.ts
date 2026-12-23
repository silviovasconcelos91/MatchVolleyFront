// Sign-up rules, same as the backend. Never apply them to the login: older accounts may not follow them.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;
const MAX_PSEUDO_LENGTH = 100;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

// Returns the message to display, or null when every field is valid.
export const validateRegistration = (email: string, pseudo: string, password: string): string | null => {
  const trimmedEmail = email.trim();
  if (!EMAIL_REGEX.test(trimmedEmail)) return 'Format d\'email invalide';
  if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
    return `L'email ne doit pas dépasser ${MAX_EMAIL_LENGTH} caractères`;
  }
  if (pseudo.trim().length > MAX_PSEUDO_LENGTH) {
    return `Le pseudo ne doit pas dépasser ${MAX_PSEUDO_LENGTH} caractères`;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`;
  }
  // Bytes, not characters: an accented letter counts for two.
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) return 'Mot de passe trop long';
  return null;
};
