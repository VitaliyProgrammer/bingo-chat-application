import { useQuery } from '@tanstack/react-query';
import { fetchChatList } from './chatsApi';

export const CHATS_QUERY_KEY = ['chats'] as const;

export function useChatList() {
  return useQuery({ queryKey: CHATS_QUERY_KEY, queryFn: fetchChatList });
}
