import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { fetchMessagePage, type ChatMessage, type MessagePage } from './messagesApi';

export type MessagePages = InfiniteData<MessagePage, number>;

export function messagesQueryKey(chatId: number) {
  return ['messages', chatId] as const;
}

export function useChatMessages(chatId: number) {
  return useInfiniteQuery({
    queryKey: messagesQueryKey(chatId),
    queryFn: ({ pageParam }) => fetchMessagePage(chatId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
    select: chronologicalMessages,
  });
}

export function chronologicalMessages(data: MessagePages): ChatMessage[] {
  const byId = new Map<number, ChatMessage>();
  for (const page of data.pages) {
    for (const message of page.messages) {
      byId.set(message.id, message);
    }
  }
  return [...byId.values()].reverse();
}
