import { useQueryClient } from '@tanstack/react-query';
import { useStompSubscription } from '../../lib/realtime/useRealtime';
import { markDelivered, markReadBy, upsertMessage } from '../messages/messageCache';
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

type ChatTopicEvent = ChatMessage | DeliveredEvent | ReadEvent;

export function useChatTopic(chatId: number) {
  const queryClient = useQueryClient();

  useStompSubscription<ChatTopicEvent>(`/topic/chat/${chatId}`, (event) => {
    queryClient.setQueryData<MessagePages>(messagesQueryKey(chatId), (pages) => {
      if (!('type' in event)) {
        return upsertMessage(pages, event);
      }
      return event.type === 'DELIVERED'
        ? markDelivered(pages, event.messageId)
        : markReadBy(pages, event.userId);
    });
  });
}
