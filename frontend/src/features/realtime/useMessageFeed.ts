import { useQueryClient } from '@tanstack/react-query';
import { showWhileHidden } from '../../lib/push/backgroundNotification';
import { usePublish, useStompSubscription } from '../../lib/realtime/useRealtime';
import { announceFirstUnread } from '../../lib/sounds/messageNotifier';
import { applyIncomingMessage } from '../chats/chatListCache';
import type { ChatSummary } from '../chats/chatsApi';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { upsertMessage } from '../messages/messageCache';
import type { ChatMessage } from '../messages/messagesApi';
import { messagesQueryKey, type MessagePages } from '../messages/useChatMessages';

const MESSAGE_FEED = '/user/queue/messages';

export function useMessageFeed(openChatId: number | null) {
  const queryClient = useQueryClient();
  const publish = usePublish();

  useStompSubscription<ChatMessage>(MESSAGE_FEED, (message) => {
    queryClient.setQueryData<MessagePages>(messagesQueryKey(message.chatId), (pages) =>
      upsertMessage(pages, message),
    );

    const isReadingNow = message.chatId === openChatId && document.visibilityState === 'visible';
    if (isReadingNow) {
      publish('/app/chat.read', { chatId: message.chatId });
    } else {
      publish('/app/chat.ack', { messageId: message.id, chatId: message.chatId });
    }

    const chats = queryClient.getQueryData<ChatSummary[]>(CHATS_QUERY_KEY);
    if (!isReadingNow) {
      void showWhileHidden({
        title: notificationTitle(message, chats),
        body: message.content,
        chatId: message.chatId,
      });
    }
    if (!chats) {
      return;
    }
    const update = applyIncomingMessage(chats, message, !isReadingNow);
    if (!update.isKnownChat) {
      void queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
      if (!isReadingNow) {
        announceFirstUnread();
      }
      return;
    }
    queryClient.setQueryData(CHATS_QUERY_KEY, update.chats);
    if (update.isFirstUnread) {
      announceFirstUnread();
    }
  });
}

function notificationTitle(message: ChatMessage, chats: ChatSummary[] | undefined) {
  const chat = chats?.find((summary) => summary.chatId === message.chatId);
  const isGroup = chat !== undefined && chat.companionId === null && !chat.selfChat;
  return isGroup ? `${chat.userName} · ${message.senderName}` : message.senderName;
}
