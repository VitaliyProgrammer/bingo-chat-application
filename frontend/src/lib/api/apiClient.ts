import { ApiError } from './ApiError';
import { sendRequest, type HttpRequest } from './http';
import { endSession, getAccessToken, refreshSession } from './session';

const UNAUTHORIZED = 401;

type AuthorizedRequest = Omit<HttpRequest, 'accessToken'>;

export async function apiRequest<T>(path: string, request: AuthorizedRequest = {}): Promise<T> {
  try {
    return await sendRequest<T>(path, { ...request, accessToken: getAccessToken() });
  } catch (error) {
    if (!isUnauthorized(error)) {
      throw error;
    }
  }

  const refreshed = await refreshSession();
  if (!refreshed) {
    endSession();
    throw new ApiError(UNAUTHORIZED, 'SESSION_EXPIRED', 'Session has expired');
  }
  return sendRequest<T>(path, { ...request, accessToken: getAccessToken() });
}

function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === UNAUTHORIZED;
}
