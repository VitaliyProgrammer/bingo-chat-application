import { storage } from '../../../lib/storage';
import { QUICK_REACTIONS } from './emojiCatalog';

const RECENT_REACTIONS_KEY = 'bingo.recentEmoji';
const RECENT_LIMIT = 16;

export function readRecentReactions(): string[] {
  try {
    const saved: unknown = JSON.parse(storage.read(RECENT_REACTIONS_KEY) ?? 'null');
    return Array.isArray(saved)
      ? saved.filter((item) => typeof item === 'string')
      : QUICK_REACTIONS;
  } catch {
    return QUICK_REACTIONS;
  }
}

export function rememberReaction(emoji: string) {
  const recent = [emoji, ...readRecentReactions().filter((item) => item !== emoji)];
  storage.write(RECENT_REACTIONS_KEY, JSON.stringify(recent.slice(0, RECENT_LIMIT)));
}
