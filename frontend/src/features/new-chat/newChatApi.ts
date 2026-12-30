import { apiRequest } from '../../lib/api/apiClient';

export interface FoundUser {
  id: number;
  firstName: string;
  lastName: string;
  nickName: string;
}

export interface CreatedChat {
  id: number;
}

export interface NewGroup {
  name: string;
  participantIds: number[];
  isPrivate: boolean;
}

export function searchUsers(query: string) {
  return apiRequest<FoundUser[]>(`/users/search?nickName=${encodeURIComponent(query)}`);
}

export function createPrivateChat(userId: number) {
  return apiRequest<CreatedChat>(`/chats/private?userId=${userId}`, { method: 'POST' });
}

export function createGroupChat(group: NewGroup) {
  return apiRequest<CreatedChat>('/chats/group', { method: 'POST', body: group });
}
