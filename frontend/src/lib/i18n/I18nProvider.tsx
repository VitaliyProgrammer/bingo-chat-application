import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext } from './I18nContext';
import { readLanguage, saveLanguage, type LanguageCode } from './language';
import { en } from './messages/en';
import { ru } from './messages/ru';
import { uk, type Messages } from './messages/uk';

const MESSAGES: Record<LanguageCode, Messages> = { uk, en, ru };

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>(readLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const selectLanguage = useCallback((nextLanguage: LanguageCode) => {
    saveLanguage(nextLanguage);
    setLanguage(nextLanguage);
  }, []);

  const contextValue = useMemo(
    () => ({ language, t: MESSAGES[language], selectLanguage }),
    [language, selectLanguage],
  );

  return <I18nContext value={contextValue}>{children}</I18nContext>;
}
