import { useMutation, useQueryClient } from '@tanstack/react-query';
import { playChirp } from '../../lib/sounds/brandSounds';
import { isSoundEnabled } from '../../lib/sounds/soundSettings';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { sendMessage, type ChatMessage, type NewMessage } from './messagesApi';
import { messagesQueryKey, type MessagePages } from './useChatMessages';

interface SendContext {
  pendingId: number;
}

let nextPendingId = -1;

export function useSendMessage(chatId: number, currentUserId: number) {
  const queryClient = useQueryClient();
  const queryKey = messagesQueryKey(chatId);

  const mutation = useMutation<ChatMessage, Error, NewMessage, SendContext>({
    mutationFn: (message) => sendMessage(message),
    onMutate: async (message) => {
      await queryClient.cancelQueries({ queryKey });
      const pending = pendingMessage(message, currentUserId);
      queryClient.setQueryData<MessagePages>(queryKey, (pages) => prependNewest(pages, pending));
      return { pendingId: pending.id };
    },
    onSuccess: (saved, _message, context) => {
      queryClient.setQueryData<MessagePages>(queryKey, (pages) =>
        replaceMessage(pages, context.pendingId, saved),
      );
    },
    onError: (_error, _message, context) => {
      if (context) {
        queryClient.setQueryData<MessagePages>(queryKey, (pages) =>
          removeMessage(pages, context.pendingId),
        );
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY }),
  });

  return function send(content: string) {
    if (isSoundEnabled()) {
      playChirp();
    }
    return mutation.mutateAsync({ chatId, content });
  };
}

function pendingMessage({ chatId, content }: NewMessage, senderId: number): ChatMessage {
  return {
    id: nextPendingId--,
    senderId,
    senderName: '',
    isSenderAdmin: false,
    chatId,
    content,
    status: 'SENT',
    createdAt: serverDateTime(new Date()),
    replyToMessageId: null,
    isPinned: false,
    editedAt: null,
    isPending: true,
  };
}

function serverDateTime(date: Date) {
  return date.toISOString().slice(0, 16).replace('T', ' T ');
}

function prependNewest(pages: MessagePages | undefined, message: ChatMessage) {
  if (!pages) {
    return pages;
  }
  const [newestPage, ...olderPages] = pages.pages;
  if (!newestPage) {
    return pages;
  }
  return {
    ...pages,
    pages: [{ ...newestPage, messages: [message, ...newestPage.messages] }, ...olderPages],
  };
}

function replaceMessage(pages: MessagePages | undefined, id: number, replacement: ChatMessage) {
  return mapMessages(pages, (messages) =>
    messages.map((message) => (message.id === id ? replacement : message)),
  );
}

function removeMessage(pages: MessagePages | undefined, id: number) {
  return mapMessages(pages, (messages) => messages.filter((message) => message.id !== id));
}

function mapMessages(
  pages: MessagePages | undefined,
  change: (messages: ChatMessage[]) => ChatMessage[],
) {
  if (!pages) {
    return pages;
  }
  return {
    ...pages,
    pages: pages.pages.map((page) => ({ ...page, messages: change(page.messages) })),
  };
}
