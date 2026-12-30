import { createContext } from 'react';
import type { LanguageCode } from './language';
import { uk, type Messages } from './messages/uk';

export interface I18nContextValue {
  language: LanguageCode;
  t: Messages;
  selectLanguage: (language: LanguageCode) => void;
}

export const I18nContext = createContext<I18nContextValue>({
  language: 'uk',
  t: uk,
  selectLanguage: () => undefined,
});
