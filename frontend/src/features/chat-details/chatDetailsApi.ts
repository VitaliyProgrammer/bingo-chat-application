import { apiRequest } from '../../lib/api/apiClient';

export interface ChatMember {
  id: number;
  fullName: string;
  nickName: string | null;
  avatarUrl: string | null;
  isOnline: boolean;
  presenceStatus: string | null;
  isAdmin: boolean;
}

export interface ChatDetails {
  chatId: number;
  createdAt: string | null;
  members: ChatMember[];
}

export interface BlockedUser {
  id: number;
  firstName: string;
  lastName: string;
  nickName: string | null;
}

export function fetchChatDetails(chatId: number) {
  return apiRequest<ChatDetails>(`/chats/${chatId}/details`);
}

export function fetchBlockedUsers() {
  return apiRequest<BlockedUser[]>('/users/blocked');
}

export function blockUser(userId: number) {
  return apiRequest<void>(`/users/${userId}/block`, { method: 'POST' });
}

export function unblockUser(userId: number) {
  return apiRequest<void>(`/users/${userId}/block`, { method: 'DELETE' });
}
