import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { storage } from '../lib/storage';
import { ThemeContext } from './ThemeContext';
import {
  DEFAULT_THEME_ID,
  getTheme,
  isThemeId,
  THEME_STORAGE_KEY,
  type Theme,
  type ThemeId,
} from './themes';

function readSavedThemeId(): ThemeId {
  const savedThemeId = storage.read(THEME_STORAGE_KEY);
  return isThemeId(savedThemeId) ? savedThemeId : DEFAULT_THEME_ID;
}

function applyThemeToDocument(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  root.dataset.tone = theme.tone;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(readSavedThemeId);
  const theme = getTheme(themeId);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const selectTheme = useCallback((nextThemeId: ThemeId) => {
    setThemeId(nextThemeId);
    storage.write(THEME_STORAGE_KEY, nextThemeId);
  }, []);

  const contextValue = useMemo(() => ({ theme, selectTheme }), [theme, selectTheme]);

  return <ThemeContext value={contextValue}>{children}</ThemeContext>;
}
