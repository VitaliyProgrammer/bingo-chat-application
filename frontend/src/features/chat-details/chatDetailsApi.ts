import { apiRequest } from '../../lib/api/apiClient';

export interface ChatMember {
  id: number;
  fullName: string;
  nickName: string | null;
  email: string | null;
  avatarUrl: string | null;
  isOnline: boolean;
  presenceStatus: string | null;
  isAdmin: boolean;
}

export interface ChatDetails {
  chatId: number;
  createdAt: string | null;
  blocked: boolean;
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

export function addGroupMembers(chatId: number, participantIds: number[]) {
  return apiRequest<void>(`/chats/${chatId}/participants`, {
    method: 'POST',
    body: { participantIds },
  });
}

export function removeGroupMember(chatId: number, userId: number) {
  return apiRequest<void>(`/chats/${chatId}/participants/${userId}`, { method: 'DELETE' });
}

export function transferGroupOwnership(chatId: number, newOwnerId: number) {
  return apiRequest<void>(`/chats/${chatId}/transfer-ownership?newOwnerId=${newOwnerId}`, {
    method: 'POST',
  });
}

export function leaveGroup(chatId: number) {
  return apiRequest<void>(`/chats/${chatId}/leave`, { method: 'POST' });
}

export function uploadGroupAvatar(chatId: number, image: Blob) {
  const form = new FormData();
  form.append('file', image, 'group-avatar.webp');
  return apiRequest<string>(`/chats/${chatId}/avatar`, { method: 'POST', body: form });
}

export function deleteGroupAvatar(chatId: number) {
  return apiRequest<void>(`/chats/${chatId}/avatar`, { method: 'DELETE' });
}

export function moderateGroup(chatId: number, shouldBlock: boolean, reason: string) {
  const action = shouldBlock ? 'block' : 'unblock';
  return apiRequest<void>(`/admin/chats/${chatId}/${action}`, {
    method: 'POST',
    body: { reason },
  });
}
