import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from './ThemeProvider';
import { THEME_STORAGE_KEY } from './themes';
import { useTheme } from './useTheme';

function renderUseTheme() {
  return renderHook(() => useTheme(), { wrapper: ThemeProvider });
}

function documentTheme() {
  const { theme, tone } = document.documentElement.dataset;
  return { theme, tone };
}

describe('ThemeProvider', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.tone;
  });

  it('applies the saved theme to the document', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'pearl');

    const { result } = renderUseTheme();

    expect(result.current.theme.id).toBe('pearl');
    expect(documentTheme()).toEqual({ theme: 'pearl', tone: 'light' });
  });

  it('falls back to Aurora when the saved theme is unknown', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'removed-theme');

    const { result } = renderUseTheme();

    expect(result.current.theme.id).toBe('aurora');
    expect(documentTheme()).toEqual({ theme: 'aurora', tone: 'dark' });
  });

  it('switches the theme and remembers the choice', () => {
    const { result } = renderUseTheme();

    act(() => {
      result.current.selectTheme('retro');
    });

    expect(documentTheme()).toEqual({ theme: 'retro', tone: 'dark' });
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('retro');
  });

  it('keeps working when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is disabled', 'SecurityError');
    });

    const { result } = renderUseTheme();
    act(() => {
      result.current.selectTheme('l-porcelain');
    });

    expect(documentTheme()).toEqual({ theme: 'l-porcelain', tone: 'light' });
  });
});

describe('useTheme', () => {
  it('explains the mistake when used outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used inside ThemeProvider',
    );
  });
});
