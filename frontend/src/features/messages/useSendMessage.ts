import { useMutation, useQueryClient } from '@tanstack/react-query';
import { playChirp } from '../../lib/sounds/brandSounds';
import { isSoundEnabled } from '../../lib/sounds/soundSettings';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { sendMessage, type ChatMessage, type NewMessage } from './messagesApi';
import { prependNewest, removeMessage, settlePending } from './messageCache';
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
        settlePending(pages, context.pendingId, saved),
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

  return function send(content: string, replyToMessageId: number | null = null) {
    if (isSoundEnabled()) {
      playChirp();
    }
    return mutation.mutateAsync({ chatId, content, replyToMessageId });
  };
}

function pendingMessage(
  { chatId, content, replyToMessageId }: NewMessage,
  senderId: number,
): ChatMessage {
  return {
    id: nextPendingId--,
    senderId,
    senderName: '',
    isSenderAdmin: false,
    chatId,
    content,
    status: 'SENT',
    createdAt: serverDateTime(new Date()),
    replyToMessageId,
    isPinned: false,
    editedAt: null,
    reactions: [],
    isPending: true,
  };
}

function serverDateTime(date: Date) {
  return date.toISOString().slice(0, 16).replace('T', ' T ');
}
