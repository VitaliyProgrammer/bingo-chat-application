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
import type { MessageToast } from './useMessageToasts';

const MESSAGE_FEED = '/user/queue/messages';

interface MessageFeedOptions {
  currentUserId: number;
  onToast: (toast: MessageToast) => void;
}

export function useMessageFeed(
  openChatId: number | null,
  { currentUserId, onToast }: MessageFeedOptions,
) {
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
      const toast = {
        messageId: message.id,
        chatId: message.chatId,
        chat,
        title: notificationTitle(message, chat),
        body: message.content,
      };
      if (document.visibilityState === 'visible') {
        onToast(toast);
      } else {
        void notifyHiddenTab(toast, t.chats.notes);
      }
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

async function notifyHiddenTab(toast: MessageToast, notesTitle: string) {
  const icon = await notificationIcon(
    toast.chat
      ? {
          name: chatTitle(toast.chat, notesTitle),
          imageUrl: chatPhoto(toast.chat),
          color: CHAT_AVATAR_COLOR[chatKind(toast.chat)],
        }
      : { name: toast.title, imageUrl: null, color: 'personal' },
  );
  await showWhileHidden({ title: toast.title, body: toast.body, chatId: toast.chatId, icon });
}
