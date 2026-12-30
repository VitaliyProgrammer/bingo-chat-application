export type AuthMode = 'register' | 'login';

export const AUTH_MODES: readonly AuthMode[] = ['register', 'login'];

export function authTabId(mode: AuthMode) {
  return `auth-tab-${mode}`;
}

export function authPanelId(mode: AuthMode) {
  return `auth-panel-${mode}`;
}
