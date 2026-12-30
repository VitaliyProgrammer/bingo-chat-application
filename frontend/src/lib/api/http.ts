import { readLanguage } from '../i18n/language';
import { ApiError, NETWORK_ERROR_CODE } from './ApiError';

export const API_PREFIX = '/api';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface HttpRequest {
  method?: HttpMethod;
  body?: unknown;
  accessToken?: string | null;
}

interface ErrorBody {
  error?: string;
  code?: string;
}

export async function sendRequest<T>(path: string, request: HttpRequest = {}): Promise<T> {
  const headers = new Headers({ 'Accept-Language': readLanguage() });
  if (request.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  if (request.accessToken) {
    headers.set('Authorization', `Bearer ${request.accessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      method: request.method ?? 'GET',
      headers,
      body: request.body === undefined ? undefined : JSON.stringify(request.body),
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR_CODE, 'Server is unreachable');
  }

  if (!response.ok) {
    throw await toApiError(response);
  }
  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = await readErrorBody(response);
  return new ApiError(
    response.status,
    body.code ?? `HTTP_${response.status}`,
    body.error ?? response.statusText,
  );
}

async function readErrorBody(response: Response): Promise<ErrorBody> {
  try {
    return (await response.json()) as ErrorBody;
  } catch {
    return {};
  }
}
