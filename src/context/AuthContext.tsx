import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { expireSession, refreshSession } from '../data/api';
import { apiLogin, apiLogout, apiRegister } from '../data/authApi';
import { tokenStore } from '../data/tokenStore';

type AuthState = {
  isAuthenticated: boolean;
  loading: boolean;
};

type AuthAction =
  | { type: 'AUTHENTICATED' }
  | { type: 'UNAUTHENTICATED' };

function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTHENTICATED':
      return { isAuthenticated: true, loading: false };
    case 'UNAUTHENTICATED':
      return { isAuthenticated: false, loading: false };
  }
}

type AuthContextValue = {
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, pseudo: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    isAuthenticated: false,
    loading: true,
  });

  const logout = useCallback(async (): Promise<void> => {
    const { refreshToken } = tokenStore.getTokens();
    if (refreshToken) {
      void apiLogout(refreshToken);
    }
    await tokenStore.clearPersisted();
    dispatch({ type: 'UNAUTHENTICATED' });
  }, []);

  useEffect(() => {
    tokenStore.setOnUnauthenticated(() => dispatch({ type: 'UNAUTHENTICATED' }));

    async function restoreSession(): Promise<void> {
      const hasSession = await tokenStore.restorePersisted();
      if (!hasSession) {
        dispatch({ type: 'UNAUTHENTICATED' });
        return;
      }

      // Offline or backend down: keep the session, requests will refresh it later.
      const result = await refreshSession();
      if (result === 'rejected') {
        await expireSession();
        return;
      }
      dispatch({ type: 'AUTHENTICATED' });
    }

    void restoreSession();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    const tokens = await apiLogin(email, password);
    await tokenStore.persistTokens(tokens.accessToken, tokens.refreshToken);
    await tokenStore.setAccount(email);
    dispatch({ type: 'AUTHENTICATED' });
  }, []);

  const register = useCallback(async (
    email: string,
    pseudo: string,
    password: string,
  ): Promise<void> => {
    await apiRegister(email, pseudo, password);
  }, []);

  const value = useMemo(
    () => ({ ...state, login, register, logout }),
    [state, login, register, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
