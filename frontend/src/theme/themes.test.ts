import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import themesCss from '../styles/themes.css?raw';
import { THEME_STORAGE_KEY, THEMES } from './themes';

function readInlineScriptThemeTones(): Record<string, string> {
  const themeTonesBlock = /const THEME_TONES = \{([^}]*)\}/.exec(indexHtml)?.[1] ?? '';
  const entries = [...themeTonesBlock.matchAll(/'?([a-z-]+)'?: '(dark|light)'/g)];
  return Object.fromEntries(
    entries.map(([, themeId = '', tone = '']): [string, string] => [themeId, tone]),
  );
}

describe('theme catalog', () => {
  it('has a CSS block with tokens for every theme', () => {
    const themeIdsInCss = [...themesCss.matchAll(/\[data-theme='([a-z-]+)'\]/g)].map(
      ([, themeId]) => themeId,
    );

    expect(themeIdsInCss).toEqual(THEMES.map((theme) => theme.id));
  });

  it('matches the inline script that applies the saved theme before first paint', () => {
    const expectedTones = Object.fromEntries(THEMES.map((theme) => [theme.id, theme.tone]));

    expect(readInlineScriptThemeTones()).toEqual(expectedTones);
    expect(indexHtml).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
  });
});
