const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

// Returns the message to display, or null when both fields are valid.
export const validateCredentials = (email: string, password: string): string | null => {
  if (!EMAIL_REGEX.test(email.trim())) return 'Format d\'email invalide';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`;
  }
  return null;
};
