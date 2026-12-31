import { useQueryClient } from '@tanstack/react-query';
import { showWhileHidden } from '../../lib/push/backgroundNotification';
import { useI18n } from '../../lib/i18n/useI18n';
import { usePublish, useStompSubscription } from '../../lib/realtime/useRealtime';
import { announceFirstUnread } from '../../lib/sounds/messageNotifier';
import { applyIncomingMessage } from '../chats/chatListCache';
import type { ChatSummary } from '../chats/chatsApi';
import { CHAT_AVATAR_COLOR, chatKind, chatPhoto, chatTitle } from '../chats/chatView';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { upsertMessage } from '../messages/messageCache';
import type { ChatMessage } from '../messages/messagesApi';
import { messagesQueryKey, type MessagePages } from '../messages/useChatMessages';
import { notificationIcon } from './notificationIcon';

const MESSAGE_FEED = '/user/queue/messages';

interface IncomingMessage {
  chat: ChatSummary | undefined;
  chatId: number;
  title: string;
  body: string;
}

export function useMessageFeed(openChatId: number | null, currentUserId: number) {
  const queryClient = useQueryClient();
  const publish = usePublish();
  const { t } = useI18n();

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
    if (!isReadingNow && message.senderId !== currentUserId) {
      const chat = chats?.find((summary) => summary.chatId === message.chatId);
      void notifyHiddenTab(
        {
          chat,
          chatId: message.chatId,
          title: notificationTitle(message, chat),
          body: message.content,
        },
        t.chats.notes,
      );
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

function notificationTitle(message: ChatMessage, chat: ChatSummary | undefined) {
  const isGroup = chat !== undefined && chat.companionId === null && !chat.selfChat;
  return isGroup ? `${chat.userName} · ${message.senderName}` : message.senderName;
}

async function notifyHiddenTab(incoming: IncomingMessage, notesTitle: string) {
  if (document.visibilityState === 'visible') {
    return;
  }
  const icon = await notificationIcon(
    incoming.chat
      ? {
          name: chatTitle(incoming.chat, notesTitle),
          imageUrl: chatPhoto(incoming.chat),
          color: CHAT_AVATAR_COLOR[chatKind(incoming.chat)],
        }
      : { name: incoming.title, imageUrl: null, color: 'personal' },
  );
  await showWhileHidden({
    title: incoming.title,
    body: incoming.body,
    chatId: incoming.chatId,
    icon,
  });
}
