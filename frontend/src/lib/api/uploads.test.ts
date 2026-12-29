import { describe, expect, it } from 'vitest';
import { uploadUrl } from './uploads';

describe('uploadUrl', () => {
  it('serves a stored file through the /api proxy', () => {
    expect(uploadUrl('avatars/olena.webp')).toBe('/api/uploads/avatars/olena.webp');
  });

  it('ignores leading slashes in the stored path', () => {
    expect(uploadUrl('/system/goose-avatar.webp')).toBe('/api/uploads/system/goose-avatar.webp');
  });

  it('keeps an absolute address as it is', () => {
    expect(uploadUrl('https://cdn.example.com/a.webp')).toBe('https://cdn.example.com/a.webp');
  });

  it('returns null when there is no file', () => {
    expect(uploadUrl(null)).toBeNull();
    expect(uploadUrl('')).toBeNull();
  });
});
