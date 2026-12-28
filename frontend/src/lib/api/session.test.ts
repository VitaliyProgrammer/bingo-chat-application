import { afterEach, describe, expect, it } from 'vitest';
import { clearSession, getRefreshToken, startSession } from './session';

const REFRESH_TOKEN_KEY = 'bingo.refreshToken';

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('session', () => {
  it('keeps a demo session inside the current tab only', () => {
    startSession({ token: 'access', refreshToken: 'demo-refresh' }, 'tab');

    expect(window.sessionStorage.getItem(REFRESH_TOKEN_KEY)).toBe('demo-refresh');
    expect(window.localStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
  });

  it('prefers the tab session over the account saved on the device', () => {
    startSession({ token: 'access', refreshToken: 'device-refresh' }, 'device');
    startSession({ token: 'access', refreshToken: 'demo-refresh' }, 'tab');

    expect(getRefreshToken()).toBe('demo-refresh');
  });

  it('replaces the demo session when a real account signs in', () => {
    startSession({ token: 'access', refreshToken: 'demo-refresh' }, 'tab');
    startSession({ token: 'access', refreshToken: 'device-refresh' }, 'device');

    expect(window.sessionStorage.getItem(REFRESH_TOKEN_KEY)).toBeNull();
    expect(getRefreshToken()).toBe('device-refresh');
  });

  it('ends only the demo session and leaves the device account alone', () => {
    startSession({ token: 'access', refreshToken: 'device-refresh' }, 'device');
    startSession({ token: 'access', refreshToken: 'demo-refresh' }, 'tab');

    clearSession();

    expect(getRefreshToken()).toBe('device-refresh');
  });
});
