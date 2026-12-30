import { apiRequest } from '../../lib/api/apiClient';
import { sendRequest } from '../../lib/api/http';
import {
  clearSession,
  getRefreshToken,
  startSession,
  type SessionTokens,
} from '../../lib/api/session';
import { forgetPushOnThisDevice } from '../../lib/push/pushSubscription';
import type { LoginValues, RegisterValues } from './authSchemas';

export interface CurrentUser {
  id: number;
  firstName: string;
  lastName: string | null;
  nickName: string;
  email: string;
  avatarUrl: string | null;
  demo: boolean;
  admin: boolean;
  unreadFeedbackReplies: number;
  preferredLanguage: string;
}

export async function logIn(values: LoginValues) {
  const tokens = await sendRequest<SessionTokens>('/auth/authentication', {
    method: 'POST',
    body: values,
  });
  startSession(tokens, 'device');
}

export async function startDemo(name: string) {
  const tokens = await sendRequest<SessionTokens>('/auth/demo', {
    method: 'POST',
    body: { name },
  });
  startSession(tokens, 'tab');
}

export async function registerAndLogIn(values: RegisterValues) {
  await sendRequest('/auth/registration', { method: 'POST', body: values });
  await logIn({ email: values.email, password: values.password });
}

export async function logOut() {
  await forgetPushOnThisDevice();
  const refreshToken = getRefreshToken();
  clearSession();
  if (!refreshToken) {
    return;
  }
  try {
    await sendRequest('/auth/logout', { method: 'POST', body: { refreshToken } });
  } catch {
    return;
  }
}

export function fetchCurrentUser() {
  return apiRequest<CurrentUser>('/users/me');
}

export async function requestPasswordReset(email: string) {
  await sendRequest<void>('/auth/password/forgot', { method: 'POST', body: { email } });
}

export async function resetPassword(token: string, newPassword: string) {
  await sendRequest<void>('/auth/password/reset', {
    method: 'POST',
    body: { token, newPassword },
  });
}
