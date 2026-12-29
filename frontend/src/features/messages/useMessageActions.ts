import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { removeMessage, upsertMessage } from './messageCache';
import {
  deleteMessage,
  editMessage,
  pinMessage,
  unpinMessage,
  type ChatMessage,
} from './messagesApi';
import { messagesQueryKey, type MessagePages } from './useChatMessages';

interface MessageEdit {
  messageId: number;
  content: string;
}

export function useMessageActions(chatId: number) {
  const queryClient = useQueryClient();
  const queryKey = messagesQueryKey(chatId);

  function storeMessage(message: ChatMessage) {
    queryClient.setQueryData<MessagePages>(queryKey, (pages) => upsertMessage(pages, message));
  }

  const edit = useMutation({
    mutationFn: ({ messageId, content }: MessageEdit) => editMessage(messageId, content),
    onSuccess: (message) => {
      storeMessage(message);
      void queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    },
  });

  const remove = useMutation({
    mutationFn: (messageId: number) => deleteMessage(messageId),
    onSuccess: (_result, messageId) => {
      queryClient.setQueryData<MessagePages>(queryKey, (pages) => removeMessage(pages, messageId));
      void queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    },
  });

  const pin = useMutation({
    mutationFn: ({ messageId, isPinned }: { messageId: number; isPinned: boolean }) =>
      isPinned ? pinMessage(messageId) : unpinMessage(messageId),
    onSuccess: storeMessage,
  });

  return {
    edit: (messageId: number, content: string) => edit.mutateAsync({ messageId, content }),
    remove: (messageId: number) => remove.mutate(messageId),
    setPinned: (messageId: number, isPinned: boolean) => pin.mutate({ messageId, isPinned }),
  };
}
