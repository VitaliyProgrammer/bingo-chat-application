import { describe, expect, it } from 'vitest';
import { splitEmoji } from './emoji';

describe('splitEmoji', () => {
  it('separates emoji from the text around them', () => {
    expect(splitEmoji('Привіт 😍 як ти? 👍🏽')).toEqual([
      { text: 'Привіт ', isEmoji: false },
      { text: '😍', isEmoji: true },
      { text: ' як ти? ', isEmoji: false },
      { text: '👍🏽', isEmoji: true },
    ]);
  });

  it('keeps joined emoji in one piece', () => {
    expect(splitEmoji('👨‍👩‍👧')).toEqual([{ text: '👨‍👩‍👧', isEmoji: true }]);
  });
});
