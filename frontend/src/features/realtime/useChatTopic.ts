import { useQueryClient } from '@tanstack/react-query';
import { useStompSubscription } from '../../lib/realtime/useRealtime';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { markDelivered, markReadBy, removeMessage, upsertMessage } from '../messages/messageCache';
import type { ChatMessage } from '../messages/messagesApi';
import { messagesQueryKey, type MessagePages } from '../messages/useChatMessages';

interface DeliveredEvent {
  type: 'DELIVERED';
  messageId: number;
}

interface ReadEvent {
  type: 'READ';
  userId: number;
}

interface DeletedEvent {
  type: 'DELETED';
  messageId: number;
}

type ChatTopicEvent = ChatMessage | DeliveredEvent | ReadEvent | DeletedEvent;

export function useChatTopic(chatId: number) {
  const queryClient = useQueryClient();

  useStompSubscription<ChatTopicEvent>(`/topic/chat/${chatId}`, (event) => {
    queryClient.setQueryData<MessagePages>(messagesQueryKey(chatId), (pages) => {
      if (!('type' in event)) {
        return upsertMessage(pages, event);
      }
      switch (event.type) {
        case 'DELIVERED':
          return markDelivered(pages, event.messageId);
        case 'READ':
          return markReadBy(pages, event.userId);
        case 'DELETED':
          return removeMessage(pages, event.messageId);
      }
    });
    const changesPreview = 'type' in event ? event.type === 'DELETED' : event.editedAt !== null;
    if (changesPreview) {
      void queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    }
  });
}
