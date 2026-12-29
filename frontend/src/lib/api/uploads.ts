import { API_PREFIX } from './http';

const ABSOLUTE_URL = /^https?:\/\//;
const LEADING_SLASHES = /^\/+/;

export function uploadUrl(path: string | null | undefined) {
  if (!path) {
    return null;
  }
  if (ABSOLUTE_URL.test(path)) {
    return path;
  }
  return `${API_PREFIX}/uploads/${path.replace(LEADING_SLASHES, '')}`;
}
