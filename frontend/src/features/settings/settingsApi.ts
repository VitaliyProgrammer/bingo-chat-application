import { apiRequest } from '../../lib/api/apiClient';
import type { LanguageCode } from '../../lib/i18n/language';

export function updateServerLanguage(language: LanguageCode) {
  return apiRequest<void>('/users/me/language', {
    method: 'PATCH',
    body: { language: language.toUpperCase() },
  });
}
