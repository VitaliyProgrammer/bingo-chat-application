import { useMutation, useQueryClient } from '@tanstack/react-query';
import { upsertMessage } from '../messageCache';
import { reactToMessage, removeReaction } from '../messagesApi';
import { messagesQueryKey, type MessagePages } from '../useChatMessages';
import { rememberReaction } from './recentReactions';

interface ReactionChange {
  messageId: number;
  emoji: string | null;
}

export function useMessageReactions(chatId: number) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({ messageId, emoji }: ReactionChange) =>
      emoji ? reactToMessage(messageId, emoji) : removeReaction(messageId),
    onSuccess: (message) => {
      queryClient.setQueryData<MessagePages>(messagesQueryKey(chatId), (pages) =>
        upsertMessage(pages, message),
      );
    },
  });

  return (messageId: number, emoji: string | null) => {
    if (emoji) {
      rememberReaction(emoji);
    }
    mutation.mutate({ messageId, emoji });
  };
}
