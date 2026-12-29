import { describe, expect, it } from 'vitest';
import { groupByDay, isEmojiOnly, lastOwnMessageId, splitEmoji } from './messageView';
import { chatMessage } from './testMessages';

const NOW = new Date(2026, 11, 29, 15, 30);

describe('groupByDay', () => {
  it('starts a new day group when the local date changes', () => {
    const yesterday = chatMessage({ id: 1, createdAt: '2026-12-28 T 09:00' });
    const morning = chatMessage({ id: 2, createdAt: '2026-12-29 T 08:00' });
    const noon = chatMessage({ id: 3, createdAt: '2026-12-29 T 10:00' });

    const days = groupByDay([yesterday, morning, noon], NOW);

    expect(days.map((day) => day.label)).toEqual(['Учора', 'Сьогодні']);
    expect(days[1]?.messages).toEqual([morning, noon]);
  });
});

describe('isEmojiOnly', () => {
  it('accepts up to three emoji', () => {
    expect(isEmojiOnly('😍')).toBe(true);
    expect(isEmojiOnly('👍🏽 🔥')).toBe(true);
    expect(isEmojiOnly('👨‍👩‍👧')).toBe(true);
  });

  it('rejects text and long emoji runs', () => {
    expect(isEmojiOnly('Привіт 😍')).toBe(false);
    expect(isEmojiOnly('😍😍😍😍')).toBe(false);
    expect(isEmojiOnly('   ')).toBe(false);
  });
});

describe('lastOwnMessageId', () => {
  it('finds the newest message from the current user', () => {
    const messages = [
      chatMessage({ id: 1, senderId: 1 }),
      chatMessage({ id: 2, senderId: 7 }),
      chatMessage({ id: 3, senderId: 1 }),
      chatMessage({ id: 4, senderId: 7 }),
    ];

    expect(lastOwnMessageId(messages, 1)).toBe(3);
    expect(lastOwnMessageId(messages, 99)).toBeNull();
  });
});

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
