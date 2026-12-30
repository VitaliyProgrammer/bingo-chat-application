import { describe, expect, it } from 'vitest';
import { en } from '../../lib/i18n/messages/en';
import { uk } from '../../lib/i18n/messages/uk';
import { typingText } from './typingText';

describe('typingText', () => {
  it('names one or two typists by their first names', () => {
    expect(typingText(['Олена Коваль'], uk.typing)).toBe('Олена друкує…');
    expect(typingText(['Олена Коваль', 'Тарас Ільченко'], uk.typing)).toBe(
      'Олена і Тарас друкують…',
    );
  });

  it('stays short for a crowd and empty for nobody', () => {
    expect(typingText(['Олена', 'Тарас', 'Марта'], uk.typing)).toBe('Кілька людей друкують…');
    expect(typingText([], uk.typing)).toBe('');
  });

  it('follows the interface language', () => {
    expect(typingText(['Olena Koval', 'Taras Ilchenko'], en.typing)).toBe(
      'Olena and Taras are typing…',
    );
  });
});
