import type { ChatSummary } from './chatsApi';

export function chatSummary(overrides: Partial<ChatSummary> = {}): ChatSummary {
  return {
    chatId: 1,
    companionId: 7,
    userName: 'Олена Коваль',
    avatarUrl: null,
    lastMessage: 'Привіт!',
    unreadCount: 0,
    presenceStatus: 'Online',
    isOnline: false,
    selfChat: false,
    isPrivate: null,
    lastActivityTime: '2026-12-29 T 12:06',
    ...overrides,
  };
}

export const NOTES_CHAT = chatSummary({
  chatId: 10,
  companionId: 1,
  userName: 'Saved Messages',
  avatarUrl: '/images/system/saved-messages.png',
  lastMessage: 'Нагадування: слайди о 18:00',
  selfChat: true,
  lastActivityTime: '2026-12-29 T 12:20',
});

export const GROUP_CHAT = chatSummary({
  chatId: 20,
  companionId: null,
  userName: 'Java Kyiv 2026',
  lastMessage: 'Назва доповіді: «Outbox»',
  unreadCount: 5,
  isPrivate: false,
  lastActivityTime: '2026-12-29 T 12:05',
});

export const OLENA_CHAT = chatSummary({ chatId: 30, isOnline: true, unreadCount: 2 });

export const ANDRIY_CHAT = chatSummary({
  chatId: 40,
  companionId: 8,
  userName: 'Андрій Мельник',
  lastMessage: '',
  lastActivityTime: '2026-12-28 T 10:18',
});
