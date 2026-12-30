export type ThemeTone = 'dark' | 'light';

export type ThemeGroup = 'neon' | 'scenes' | 'light' | 'dark';

interface ThemeDefinition {
  id: string;
  swatch: readonly [string, string];
  tone: ThemeTone;
  group: ThemeGroup;
}

export const THEMES = [
  {
    id: 'aurora',
    swatch: ['#7c5ad0', '#d2528f'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'miami',
    swatch: ['#d6762f', '#cf4293'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'tokyo',
    swatch: ['#c50c4a', '#703abd'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'ruby',
    swatch: ['#b01a53', '#d9844c'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'pearl',
    swatch: ['#7159d0', '#d2528f'],
    tone: 'light',
    group: 'neon',
  },
  {
    id: 'retro',
    swatch: ['#b15172', '#3b8190'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'aloha',
    swatch: ['#37658f', '#b86c5c'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'desert',
    swatch: ['#a76644', '#6a7959'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'rain',
    swatch: ['#405877', '#936d43'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'golden',
    swatch: ['#b58254', '#458b8b'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'l-cloud',
    swatch: ['#49587b', '#406688'],
    tone: 'light',
    group: 'light',
  },
  {
    id: 'l-porcelain',
    swatch: ['#565694', '#4f639b'],
    tone: 'light',
    group: 'light',
  },
  {
    id: 'd-graphite',
    swatch: ['#5b749e', '#4f6690'],
    tone: 'dark',
    group: 'dark',
  },
  {
    id: 'd-oled',
    swatch: ['#61568e', '#534a7e'],
    tone: 'dark',
    group: 'dark',
  },
] as const satisfies readonly ThemeDefinition[];

export type Theme = (typeof THEMES)[number];

export type ThemeId = Theme['id'];

export const THEME_GROUPS: readonly ThemeGroup[] = ['neon', 'scenes', 'light', 'dark'];

export const DEFAULT_THEME_ID: ThemeId = 'aurora';

export const THEME_STORAGE_KEY = 'bingo.theme';

export function isThemeId(value: string | null): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

export function getTheme(themeId: ThemeId): Theme {
  const theme = THEMES.find((candidate) => candidate.id === themeId);
  if (!theme) {
    throw new Error(`Unknown theme: ${themeId}`);
  }
  return theme;
}

export function themeSwatchFill(theme: Theme): string {
  const [start, end] = theme.swatch;
  return `linear-gradient(135deg, ${start} 50%, ${end} 50%)`;
}
