import { formatDayLabel, localDayKey, parseServerDateTime } from '../../lib/dates';
import type { ChatMessage } from './messagesApi';

export interface MessageDay {
  key: string;
  label: string;
  messages: ChatMessage[];
}

const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200D|\uFE0F|\s)+$/u;
const MAX_BIG_EMOJI = 3;
const AUTHOR_COLORS = ['text-author-1', 'text-author-2'] as const;

export function groupByDay(messages: ChatMessage[], now = new Date()): MessageDay[] {
  const days: MessageDay[] = [];

  for (const message of messages) {
    const sentAt = parseServerDateTime(message.createdAt) ?? now;
    const key = localDayKey(sentAt);
    const currentDay = days.at(-1);

    if (currentDay?.key === key) {
      currentDay.messages.push(message);
    } else {
      days.push({ key, label: formatDayLabel(sentAt, now), messages: [message] });
    }
  }
  return days;
}

export function isEmojiOnly(text: string) {
  const trimmed = text.trim();
  if (!trimmed || !EMOJI_ONLY.test(trimmed)) {
    return false;
  }
  const pictographs = trimmed.match(/\p{Extended_Pictographic}/gu) ?? [];
  return pictographs.length <= MAX_BIG_EMOJI;
}

export function authorColorClass(senderId: number) {
  return AUTHOR_COLORS[senderId % AUTHOR_COLORS.length];
}

export function lastOwnMessageId(messages: ChatMessage[], currentUserId: number) {
  return messages.findLast((message) => message.senderId === currentUserId)?.id ?? null;
}
