export type AuthMode = 'register' | 'login';

export const AUTH_MODES: readonly { mode: AuthMode; tabLabel: string }[] = [
  { mode: 'register', tabLabel: 'Реєстрація' },
  { mode: 'login', tabLabel: 'Вхід' },
];

export function authTabId(mode: AuthMode) {
  return `auth-tab-${mode}`;
}

export function authPanelId(mode: AuthMode) {
  return `auth-panel-${mode}`;
}
