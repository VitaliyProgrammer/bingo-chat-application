import { storage, tabStorage } from '../storage';
import { sendRequest } from './http';

const REFRESH_TOKEN_KEY = 'bingo.refreshToken';

export interface SessionTokens {
  token: string;
  refreshToken: string;
}

export type SessionPersistence = 'device' | 'tab';

type SessionEndedListener = () => void;

let accessToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;
const sessionEndedListeners = new Set<SessionEndedListener>();

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return tabStorage.read(REFRESH_TOKEN_KEY) ?? storage.read(REFRESH_TOKEN_KEY);
}

function currentPersistence(): SessionPersistence {
  return tabStorage.read(REFRESH_TOKEN_KEY) ? 'tab' : 'device';
}

function storeFor(persistence: SessionPersistence) {
  return persistence === 'tab' ? tabStorage : storage;
}

export function startSession(
  tokens: SessionTokens,
  persistence: SessionPersistence = currentPersistence(),
) {
  accessToken = tokens.token;
  if (persistence === 'device') {
    tabStorage.remove(REFRESH_TOKEN_KEY);
  }
  storeFor(persistence).write(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearSession() {
  accessToken = null;
  storeFor(currentPersistence()).remove(REFRESH_TOKEN_KEY);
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
