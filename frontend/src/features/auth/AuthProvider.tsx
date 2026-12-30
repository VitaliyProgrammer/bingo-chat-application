import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getRefreshToken, onSessionEnded, refreshSession } from '../../lib/api/session';
import * as authApi from './authApi';
import type { CurrentUser } from './authApi';
import { AuthContext, type AuthContextValue, type AuthState } from './AuthContext';
import type { LoginValues, RegisterValues } from './authSchemas';

function initialAuthState(): AuthState {
  return getRefreshToken() ? { status: 'checking' } : { status: 'guest' };
}

async function restoreUser() {
  const refreshed = await refreshSession();
  return refreshed ? authApi.fetchCurrentUser() : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(initialAuthState);
  const isChecking = state.status === 'checking';

  useEffect(() => {
    return onSessionEnded(() => {
      setState({ status: 'guest' });
    });
  }, []);

  useEffect(() => {
    if (!isChecking) {
      return;
    }
    let isCurrent = true;
    restoreUser()
      .then((user) => {
        if (isCurrent) {
          setState(user ? { status: 'authenticated', user } : { status: 'guest' });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setState({ status: 'guest' });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [isChecking]);

  const logIn = useCallback(async (values: LoginValues) => {
    await authApi.logIn(values);
    const user = await authApi.fetchCurrentUser();
    setState({ status: 'authenticated', user });
  }, []);

  const register = useCallback(async (values: RegisterValues) => {
    await authApi.registerAndLogIn(values);
    const user = await authApi.fetchCurrentUser();
    setState({ status: 'authenticated', user });
  }, []);

  const startDemo = useCallback(async (name: string) => {
    await authApi.startDemo(name);
    const user = await authApi.fetchCurrentUser();
    setState({ status: 'authenticated', user });
  }, []);

  const logOut = useCallback(async () => {
    await authApi.logOut();
    setState({ status: 'guest' });
  }, []);

  const updateUser = useCallback((changes: Partial<CurrentUser>) => {
    setState((current) =>
      current.status === 'authenticated'
        ? { status: 'authenticated', user: { ...current.user, ...changes } }
        : current,
    );
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ state, logIn, register, startDemo, logOut, updateUser }),
    [state, logIn, register, startDemo, logOut, updateUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
