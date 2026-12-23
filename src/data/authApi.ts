import { API_URL } from './api';

type AuthResponse = {
  accessToken: string;
  refreshToken: string;
};

type UserResponse = {
  id: string;
  email: string;
  pseudo: string;
};

type ApiWrapper<T> = {
  data: T;
  message: string;
  status: number;
};

const postAuth = (action: string, body: object): Promise<Response> =>
  fetch(`${API_URL}/api/v1/auth:${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

// Login and register share a per-IP rate limit.
function rateLimitMessage(res: Response): string {
  const seconds = Number(res.headers.get('Retry-After'));
  const delay = seconds > 0 ? `${Math.ceil(seconds)} s` : 'une minute';
  return `Trop de tentatives. Réessayez dans ${delay}.`;
}

async function parseOrThrow<T>(res: Response): Promise<T> {
  if (res.status === 429) throw new Error(rateLimitMessage(res));
  // A proxy error page is not JSON: fall back to the generic message.
  const body = await res.json().catch(() => null) as ApiWrapper<T> | null;
  if (!res.ok || !body) throw new Error(body?.message ?? 'Erreur inconnue');
  return body.data;
}

export const apiLogin = async (email: string, password: string): Promise<AuthResponse> =>
  parseOrThrow<AuthResponse>(await postAuth('login', { email, password }));

export const apiRegister = async (
  email: string,
  pseudo: string,
  password: string,
): Promise<UserResponse> =>
  parseOrThrow<UserResponse>(await postAuth('register', { email, pseudo, password }));

// Best effort: the local session is cleared whatever the backend answers.
export const apiLogout = async (refreshToken: string): Promise<void> => {
  await postAuth('logout', { refreshToken }).catch(() => undefined);
};
