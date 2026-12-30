import { storage } from '../storage';

export const LANGUAGES = [
  { code: 'uk', label: 'UK', name: 'Українська' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ru', label: 'RU', name: 'Русский' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'uk';

export const LANGUAGE_STORAGE_KEY = 'bingo.language';

export function isLanguageCode(value: string | null): value is LanguageCode {
  return LANGUAGES.some((language) => language.code === value);
}

export function readLanguage(): LanguageCode {
  const savedLanguage = storage.read(LANGUAGE_STORAGE_KEY);
  return isLanguageCode(savedLanguage) ? savedLanguage : DEFAULT_LANGUAGE;
}

export function saveLanguage(language: LanguageCode) {
  storage.write(LANGUAGE_STORAGE_KEY, language);
}

export const LOCALES: Record<LanguageCode, string> = {
  uk: 'uk-UA',
  en: 'en-GB',
  ru: 'ru-RU',
};
