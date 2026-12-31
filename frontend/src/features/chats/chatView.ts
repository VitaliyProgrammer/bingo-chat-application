import type { AvatarColor } from '../../components/ui/avatarPalette';
import type { ChatSummary } from './chatsApi';

export type ChatKind = 'notes' | 'group' | 'person';

export const CHAT_AVATAR_COLOR: Record<ChatKind, AvatarColor> = {
  notes: 'muted',
  group: 'theme',
  person: 'personal',
};

export const CHAT_FILTERS = ['all', 'unread', 'groups'] as const;

export type ChatFilter = (typeof CHAT_FILTERS)[number];

const MATCHES_FILTER: Record<ChatFilter, (chat: ChatSummary) => boolean> = {
  all: () => true,
  unread: (chat) => chat.unreadCount > 0,
  groups: (chat) => chatKind(chat) === 'group',
};

export function chatKind(chat: ChatSummary): ChatKind {
  if (chat.selfChat) {
    return 'notes';
  }
  return chat.companionId === null ? 'group' : 'person';
}

export function isChatOnline(chat: ChatSummary) {
  return chatKind(chat) === 'person' && chat.isOnline;
}

export function chatTitle(chat: ChatSummary, notesTitle: string) {
  return chat.selfChat ? notesTitle : chat.userName;
}

export function visibleChats(
  chats: ChatSummary[],
  filter: ChatFilter,
  searchText: string,
  notesTitle: string,
) {
  const needle = normalize(searchText);

  return chats.filter(
    (chat) =>
      MATCHES_FILTER[filter](chat) && normalize(chatTitle(chat, notesTitle)).includes(needle),
  );
}

export function countUnreadChats(chats: ChatSummary[]) {
  return chats.filter((chat) => chat.unreadCount > 0).length;
}

function normalize(text: string) {
  return text.trim().toLocaleLowerCase();
}

export function chatPhoto(chat: ChatSummary) {
  return chatKind(chat) === 'notes' ? null : chat.avatarUrl;
}
