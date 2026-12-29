import type { ChatMessage, MessagePage } from './messagesApi';

export function chatMessage(overrides: Partial<ChatMessage> = {}): ChatMessage {
  return {
    id: 1,
    senderId: 7,
    senderName: 'Олена Коваль',
    isSenderAdmin: false,
    chatId: 30,
    content: 'Привіт!',
    status: 'SENT',
    createdAt: '2026-12-29 T 12:00',
    replyToMessageId: null,
    isPinned: false,
    editedAt: null,
    reactions: [],
    ...overrides,
  };
}

export function messagePage(newestFirst: ChatMessage[], totalPages = 1, page = 0): MessagePage {
  return {
    messages: newestFirst,
    page,
    size: 30,
    totalElements: newestFirst.length,
    totalPages,
  };
}

export const SIDE_PANEL_CLOSED = {
  isSidePanelOpen: false,
  onToggleSidePanel: () => undefined,
};
