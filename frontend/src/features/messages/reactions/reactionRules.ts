import type { Reaction } from '../messagesApi';
import { GROUP_REACTION_LIMIT } from './emojiCatalog';

export function myReaction(reactions: Reaction[], userId: number) {
  return reactions.find((reaction) => reaction.userIds.includes(userId))?.emoji ?? null;
}

export function isReactionBlocked(reactions: Reaction[], emoji: string, isGroup: boolean) {
  return (
    isGroup &&
    reactions.length >= GROUP_REACTION_LIMIT &&
    !reactions.some((reaction) => reaction.emoji === emoji)
  );
}

export function nextReaction(reactions: Reaction[], userId: number, emoji: string) {
  return myReaction(reactions, userId) === emoji ? null : emoji;
}
