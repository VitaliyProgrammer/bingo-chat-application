import './ChatWindow.css';
import type { CurrentUser } from '../auth/authApi';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatTitle } from '../chats/chatView';
import { TypingIndicator } from '../realtime/TypingIndicator';
import { useChatTopic } from '../realtime/useChatTopic';
import { useTypingIndicator } from '../realtime/useTypingIndicator';
import { useTypingNotifier } from '../realtime/useTypingNotifier';
import { ChatHeader } from './ChatHeader';
import { MessageComposer } from './MessageComposer';
import { MessageFeed } from './MessageFeed';
import { useMessageReactions } from './reactions/useMessageReactions';
import { useChatMessages } from './useChatMessages';
import { useMarkChatOpened } from './useMarkChatOpened';
import { useSendMessage } from './useSendMessage';

interface ChatWindowProps {
  chat: ChatSummary;
  currentUser: CurrentUser;
}

export function ChatWindow({ chat, currentUser }: ChatWindowProps) {
  const currentUserId = currentUser.id;
  const history = useChatMessages(chat.chatId);
  const send = useSendMessage(chat.chatId, currentUserId);
  const react = useMessageReactions(chat.chatId);
  const typingNames = useTypingIndicator(chat.chatId, currentUserId);
  const typing = useTypingNotifier(chat.chatId);
  useMarkChatOpened(chat.chatId);
  useChatTopic(chat.chatId);

  return (
    <section aria-label={`Чат: ${chatTitle(chat)}`} className="flex min-h-0 flex-1 flex-col">
      <ChatHeader chat={chat} currentUser={currentUser} />
      {history.isPending && (
        <p role="status" className="m-0 grid flex-1 place-items-center text-muted">
          Завантажуємо повідомлення…
        </p>
      )}
      {history.isError && (
        <div role="alert" className="grid flex-1 place-content-center justify-items-center gap-3">
          <p className="m-0 text-muted">Не вдалося завантажити повідомлення.</p>
          <button
            type="button"
            className="glass-chip rounded-full px-4 py-2 text-hint font-semibold text-ink"
            onClick={() => void history.refetch()}
          >
            Спробувати ще
          </button>
        </div>
      )}
      {history.isSuccess && (
        <MessageFeed
          messages={history.data}
          currentUserId={currentUserId}
          isGroup={chatKind(chat) === 'group'}
          hasOlder={history.hasNextPage}
          isLoadingOlder={history.isFetchingNextPage}
          onLoadOlder={() => void history.fetchNextPage()}
          onReact={react}
        />
      )}
      <TypingIndicator names={typingNames} />
      <MessageComposer
        isDisabled={!history.isSuccess}
        onSend={send}
        onTyping={typing.noteTyping}
        onTypingStop={typing.stopTyping}
      />
    </section>
  );
}
