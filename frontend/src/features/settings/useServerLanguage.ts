import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useAuth } from '../auth/useAuth';
import { useI18n } from '../../lib/i18n/useI18n';
import { updateServerLanguage } from './settingsApi';

export function useServerLanguage() {
  const { language } = useI18n();
  const { state, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const serverLanguage = state.status === 'authenticated' ? state.user.preferredLanguage : null;
  const expectedLanguage = language.toUpperCase();

  useEffect(() => {
    if (serverLanguage === null || serverLanguage === expectedLanguage) {
      return;
    }
    updateServerLanguage(language)
      .then(() => {
        updateUser({ preferredLanguage: expectedLanguage });
        return queryClient.invalidateQueries();
      })
      .catch(() => undefined);
  }, [serverLanguage, expectedLanguage, language, updateUser, queryClient]);
}
