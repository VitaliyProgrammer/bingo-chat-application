import { useQuery } from '@tanstack/react-query';
import { fetchChatDetails } from './chatDetailsApi';

const PRESENCE_REFRESH_MS = 60_000;

export function chatDetailsQueryKey(chatId: number) {
  return ['chat-details', chatId] as const;
}

export function useChatDetails(chatId: number, isVisible = true) {
  return useQuery({
    queryKey: chatDetailsQueryKey(chatId),
    queryFn: () => fetchChatDetails(chatId),
    refetchInterval: isVisible ? PRESENCE_REFRESH_MS : false,
  });
}
