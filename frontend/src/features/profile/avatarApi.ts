import { apiRequest } from '../../lib/api/apiClient';

export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_MAX_BYTES = 10 * 1024 * 1024;

export function uploadAvatar(image: Blob) {
  const form = new FormData();
  form.append('file', image, 'avatar.webp');
  return apiRequest<string>('/users/me/avatar', { method: 'POST', body: form });
}

export function deleteAvatar() {
  return apiRequest<void>('/users/me/avatar', { method: 'DELETE' });
}
