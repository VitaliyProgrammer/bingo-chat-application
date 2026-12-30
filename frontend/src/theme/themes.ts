export type ThemeTone = 'dark' | 'light';

export type ThemeGroup = 'neon' | 'scenes' | 'light' | 'dark';

interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  swatch: readonly [string, string];
  tone: ThemeTone;
  group: ThemeGroup;
}

export const THEMES = [
  {
    id: 'aurora',
    name: 'Аврора',
    description: 'Фіолет, бірюза і рожевий неон',
    swatch: ['#7c5ad0', '#d2528f'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'miami',
    name: 'Захід у Маямі',
    description: 'Помаранч, гаряча рожева і бузок',
    swatch: ['#d6762f', '#cf4293'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'tokyo',
    name: 'Токійська ніч',
    description: 'Червоний неон і електрик, без «вібрації» кольорів',
    swatch: ['#c50c4a', '#703abd'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'ruby',
    name: 'Рубін і золото',
    description: 'Глибокий рубін з теплим золотом',
    swatch: ['#b01a53', '#d9844c'],
    tone: 'dark',
    group: 'neon',
  },
  {
    id: 'pearl',
    name: 'Перлинний ранок',
    description: 'Світле скло з пастельним неоном',
    swatch: ['#7159d0', '#d2528f'],
    tone: 'light',
    group: 'neon',
  },
  {
    id: 'retro',
    name: 'Неоновий прибій',
    description: 'Захід сонця 80-х, пальми й тихий неон узбережжя',
    swatch: ['#b15172', '#3b8190'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'aloha',
    name: 'Тропічна лагуна',
    description: 'Медузи, морські зірки, корали й мушлі',
    swatch: ['#37658f', '#b86c5c'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'desert',
    name: 'Пустельна траса',
    description: 'Захід над пустелею, теракота й шавлія',
    swatch: ['#a76644', '#6a7959'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'rain',
    name: 'Нічне місто під дощем',
    description: 'Ліхтарі, мокрий асфальт і теплі вікна',
    swatch: ['#405877', '#936d43'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'golden',
    name: 'Золота година',
    description: 'Сонце над пагорбами, персик і бірюза',
    swatch: ['#b58254', '#458b8b'],
    tone: 'dark',
    group: 'scenes',
  },
  {
    id: 'l-cloud',
    name: 'Хмара',
    description: 'Прохолодний сіро-білий, сланцево-синій',
    swatch: ['#49587b', '#406688'],
    tone: 'light',
    group: 'light',
  },
  {
    id: 'l-porcelain',
    name: 'Порцеляна',
    description: 'Нейтральний білий, м’який індиго',
    swatch: ['#565694', '#4f639b'],
    tone: 'light',
    group: 'light',
  },
  {
    id: 'd-graphite',
    name: 'Графіт',
    description: 'Нейтральний графіт, спокійний синій',
    swatch: ['#5b749e', '#4f6690'],
    tone: 'dark',
    group: 'dark',
  },
  {
    id: 'd-oled',
    name: 'М’який OLED',
    description: 'Майже чорний без різкого білого',
    swatch: ['#61568e', '#534a7e'],
    tone: 'dark',
    group: 'dark',
  },
] as const satisfies readonly ThemeDefinition[];

export type Theme = (typeof THEMES)[number];

export type ThemeId = Theme['id'];

export const THEME_GROUPS: readonly { id: ThemeGroup; label: string }[] = [
  { id: 'neon', label: 'Неон' },
  { id: 'scenes', label: 'Сцени' },
  { id: 'light', label: 'Світлі' },
  { id: 'dark', label: 'Темні' },
];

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
