import { storage } from '../storage';
import { sendRequest } from './http';

const REFRESH_TOKEN_KEY = 'bingo.refreshToken';

export interface SessionTokens {
  token: string;
  refreshToken: string;
}

type SessionEndedListener = () => void;

let accessToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;
const sessionEndedListeners = new Set<SessionEndedListener>();

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return storage.read(REFRESH_TOKEN_KEY);
}

export function startSession(tokens: SessionTokens) {
  accessToken = tokens.token;
  storage.write(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearSession() {
  accessToken = null;
  storage.remove(REFRESH_TOKEN_KEY);
}

export function onSessionEnded(listener: SessionEndedListener) {
  sessionEndedListeners.add(listener);
  return () => {
    sessionEndedListeners.delete(listener);
  };
}

export function endSession() {
  clearSession();
  sessionEndedListeners.forEach((listener) => {
    listener();
  });
}

export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= exchangeRefreshToken().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function exchangeRefreshToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    return false;
  }
  try {
    const tokens = await sendRequest<SessionTokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });
    startSession(tokens);
    return true;
  } catch {
    clearSession();
    return false;
  }
}
