import { describe, expect, it } from 'vitest';
import { typingText } from './typingText';

describe('typingText', () => {
  it('names one or two typists by their first names', () => {
    expect(typingText(['Олена Коваль'])).toBe('Олена друкує…');
    expect(typingText(['Олена Коваль', 'Тарас Ільченко'])).toBe('Олена і Тарас друкують…');
  });

  it('stays short for a crowd and empty for nobody', () => {
    expect(typingText(['Олена', 'Тарас', 'Марта'])).toBe('Кілька людей друкують…');
    expect(typingText([])).toBe('');
  });
});
