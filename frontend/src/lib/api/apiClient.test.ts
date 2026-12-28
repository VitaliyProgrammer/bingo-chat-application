import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from './apiClient';
import { ApiError } from './ApiError';
import { getAccessToken, getRefreshToken, onSessionEnded, startSession } from './session';

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function urlOf(input: Parameters<typeof fetch>[0]) {
  if (typeof input === 'string') {
    return input;
  }
  return input instanceof URL ? input.href : input.url;
}

function requestUrl(call: Parameters<typeof fetch>) {
  return urlOf(call[0]);
}

function requestHeaders(call: Parameters<typeof fetch>) {
  return new Headers(call[1]?.headers);
}

function refreshCalls() {
  return fetchMock.mock.calls.filter((call) => requestUrl(call) === '/api/auth/refresh');
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  startSession({ token: 'expired-access', refreshToken: 'refresh-1' });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe('apiRequest', () => {
  it('sends the access token and the Ukrainian language through the /api proxy', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { id: 1 }));

    await apiRequest('/users/me');

    const [call] = fetchMock.mock.calls;
    if (!call) {
      throw new Error('fetch was not called');
    }
    expect(requestUrl(call)).toBe('/api/users/me');
    expect(requestHeaders(call).get('Authorization')).toBe('Bearer expired-access');
    expect(requestHeaders(call).get('Accept-Language')).toBe('uk');
  });

  it('refreshes an expired token once and repeats the request', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { code: 'TOKEN_EXPIRED' }))
      .mockResolvedValueOnce(
        jsonResponse(200, { token: 'fresh-access', refreshToken: 'refresh-2' }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { id: 1 }));

    const user = await apiRequest<{ id: number }>('/users/me');

    expect(user).toEqual({ id: 1 });
    expect(getAccessToken()).toBe('fresh-access');
    expect(getRefreshToken()).toBe('refresh-2');
    const repeated = fetchMock.mock.calls[2];
    if (!repeated) {
      throw new Error('request was not repeated');
    }
    expect(requestHeaders(repeated).get('Authorization')).toBe('Bearer fresh-access');
  });

  it('shares one refresh between requests that expire at the same time', async () => {
    fetchMock.mockImplementation((input, init) => {
      const url = urlOf(input);
      if (url === '/api/auth/refresh') {
        return Promise.resolve(
          jsonResponse(200, { token: 'fresh-access', refreshToken: 'refresh-2' }),
        );
      }
      const authorization = new Headers(init?.headers).get('Authorization');
      return Promise.resolve(
        authorization === 'Bearer fresh-access'
          ? jsonResponse(200, { url })
          : jsonResponse(401, { code: 'TOKEN_EXPIRED' }),
      );
    });

    await Promise.all([apiRequest('/users/me'), apiRequest('/chats'), apiRequest('/notes')]);

    expect(refreshCalls()).toHaveLength(1);
  });

  it('ends the session when the refresh token is rejected', async () => {
    const sessionEnded = vi.fn();
    const unsubscribe = onSessionEnded(sessionEnded);
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { code: 'TOKEN_EXPIRED' }))
      .mockResolvedValueOnce(jsonResponse(401, { code: 'INVALID_TOKEN' }));

    await expect(apiRequest('/users/me')).rejects.toMatchObject({ code: 'SESSION_EXPIRED' });

    expect(sessionEnded).toHaveBeenCalledOnce();
    expect(getRefreshToken()).toBeNull();
    unsubscribe();
  });

  it('turns a failed connection into a network error', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const request = apiRequest('/users/me');

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });
});
