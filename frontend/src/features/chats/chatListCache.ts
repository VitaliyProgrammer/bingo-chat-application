import type { ChatMessage } from '../messages/messagesApi';
import type { ChatSummary } from './chatsApi';

export interface IncomingMessageUpdate {
  chats: ChatSummary[];
  isKnownChat: boolean;
  isFirstUnread: boolean;
}

export function applyIncomingMessage(
  chats: ChatSummary[],
  message: ChatMessage,
  countsAsUnread: boolean,
): IncomingMessageUpdate {
  const target = chats.find((chat) => chat.chatId === message.chatId);
  if (!target) {
    return { chats, isKnownChat: false, isFirstUnread: false };
  }

  const updated: ChatSummary = {
    ...target,
    lastMessage: message.content,
    lastActivityTime: message.createdAt,
    unreadCount: countsAsUnread ? target.unreadCount + 1 : 0,
  };
  const others = chats.filter((chat) => chat !== target);
  const pinnedOnTop = others.filter((chat) => chat.selfChat);
  const rest = others.filter((chat) => !chat.selfChat);

  return {
    chats: [...pinnedOnTop, updated, ...rest],
    isKnownChat: true,
    isFirstUnread: countsAsUnread && target.unreadCount === 0,
  };
}
