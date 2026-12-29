import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { markChatOpened } from './messagesApi';

export function useMarkChatOpened(chatId: number) {
  const queryClient = useQueryClient();

  useEffect(() => {
    function markOpened() {
      markChatOpened(chatId)
        .then(() => queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY }))
        .catch(() => undefined);
    }

    function markOpenedWhenVisible() {
      if (document.visibilityState === 'visible') {
        markOpened();
      }
    }

    markOpened();
    document.addEventListener('visibilitychange', markOpenedWhenVisible);
    return () => document.removeEventListener('visibilitychange', markOpenedWhenVisible);
  }, [chatId, queryClient]);
}
