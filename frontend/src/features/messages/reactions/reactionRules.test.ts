import { describe, expect, it } from 'vitest';
import { isReactionBlocked, myReaction, nextReaction } from './reactionRules';

const REACTIONS = [
  { emoji: '🔥', count: 2, userIds: [1, 7] },
  { emoji: '😂', count: 1, userIds: [7] },
];

describe('reactionRules', () => {
  it('finds my reaction and toggles it off', () => {
    expect(myReaction(REACTIONS, 1)).toBe('🔥');
    expect(nextReaction(REACTIONS, 1, '🔥')).toBeNull();
    expect(nextReaction(REACTIONS, 1, '😂')).toBe('😂');
  });

  it('blocks a ninth kind of reaction only in groups', () => {
    const eight = Array.from({ length: 8 }, (_, index) => ({
      emoji: String(index),
      count: 1,
      userIds: [index],
    }));

    expect(isReactionBlocked(eight, '🚀', true)).toBe(true);
    expect(isReactionBlocked(eight, '3', true)).toBe(false);
    expect(isReactionBlocked(eight, '🚀', false)).toBe(false);
  });
});
