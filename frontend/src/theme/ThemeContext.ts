import { createContext } from 'react';
import type { Theme, ThemeId } from './themes';

export interface ThemeContextValue {
  theme: Theme;
  selectTheme: (themeId: ThemeId) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
