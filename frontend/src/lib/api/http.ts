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
  const isForm = request.body instanceof FormData;
  if (request.body !== undefined && !isForm) {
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
      body: isForm ? (request.body as FormData) : bodyAsJson(request.body),
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR_CODE, 'Server is unreachable');
  }

  if (!response.ok) {
    throw await toApiError(response);
  }
  return parseBody(await response.text()) as T;
}

function bodyAsJson(body: unknown) {
  return body === undefined ? undefined : JSON.stringify(body);
}

function parseBody(body: string): unknown {
  if (!body) {
    return undefined;
  }
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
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
