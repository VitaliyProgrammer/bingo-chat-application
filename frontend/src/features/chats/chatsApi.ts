import { apiRequest } from '../../lib/api/apiClient';

export interface ChatSummary {
  chatId: number;
  companionId: number | null;
  userName: string;
  avatarUrl: string | null;
  lastMessage: string;
  unreadCount: number;
  presenceStatus: string | null;
  isOnline: boolean;
  selfChat: boolean;
  isPrivate: boolean | null;
  lastActivityTime: string | null;
}

export function fetchChatList() {
  return apiRequest<ChatSummary[]>('/chats/sidebar');
}
