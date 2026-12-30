import { createContext } from 'react';
import type { CurrentUser } from './authApi';
import type { LoginValues, RegisterValues } from './authSchemas';

export type AuthState =
  { status: 'checking' } | { status: 'guest' } | { status: 'authenticated'; user: CurrentUser };

export interface AuthContextValue {
  state: AuthState;
  logIn: (values: LoginValues) => Promise<void>;
  register: (values: RegisterValues) => Promise<void>;
  startDemo: (name: string) => Promise<void>;
  logOut: () => Promise<void>;
  updateUser: (changes: Partial<CurrentUser>) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
