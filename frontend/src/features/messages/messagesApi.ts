import { apiRequest } from '../../lib/api/apiClient';

export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';

export interface Reaction {
  emoji: string;
  count: number;
  userIds: number[];
}

export interface ChatMessage {
  id: number;
  senderId: number;
  senderName: string;
  isSenderAdmin: boolean;
  chatId: number;
  content: string;
  status: MessageStatus;
  createdAt: string;
  replyToMessageId: number | null;
  isPinned: boolean;
  editedAt: string | null;
  reactions: Reaction[];
  isPending?: boolean;
}

export interface MessagePage {
  messages: ChatMessage[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface NewMessage {
  chatId: number;
  content: string;
  replyToMessageId: number | null;
}

export const MESSAGE_PAGE_SIZE = 30;
export const MESSAGE_MAX_LENGTH = 2000;

export function fetchMessagePage(chatId: number, page: number) {
  return apiRequest<MessagePage>(`/messages/chat/${chatId}?page=${page}&size=${MESSAGE_PAGE_SIZE}`);
}

export function sendMessage(message: NewMessage) {
  return apiRequest<ChatMessage>('/messages', { method: 'POST', body: message });
}

export function editMessage(messageId: number, content: string) {
  return apiRequest<ChatMessage>(`/messages/${messageId}`, { method: 'PUT', body: { content } });
}

export function deleteMessage(messageId: number) {
  return apiRequest<undefined>(`/messages/${messageId}`, { method: 'DELETE' });
}

export function pinMessage(messageId: number) {
  return apiRequest<ChatMessage>(`/messages/${messageId}/pin`, { method: 'POST' });
}

export function unpinMessage(messageId: number) {
  return apiRequest<ChatMessage>(`/messages/${messageId}/pin`, { method: 'DELETE' });
}

export function reactToMessage(messageId: number, emoji: string) {
  return apiRequest<ChatMessage>(`/messages/${messageId}/reactions`, {
    method: 'POST',
    body: { emoji },
  });
}

export function removeReaction(messageId: number) {
  return apiRequest<ChatMessage>(`/messages/${messageId}/reactions`, { method: 'DELETE' });
}

export function markChatOpened(chatId: number) {
  return apiRequest<undefined>(`/chats/${chatId}/open`, { method: 'POST' });
}
