import './ChatWindow.css';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatTitle } from '../chats/chatView';
import { ChatHeader } from './ChatHeader';
import { MessageComposer } from './MessageComposer';
import { MessageFeed } from './MessageFeed';
import { useChatMessages } from './useChatMessages';
import { useMarkChatOpened } from './useMarkChatOpened';
import { useSendMessage } from './useSendMessage';

interface ChatWindowProps {
  chat: ChatSummary;
  currentUserId: number;
}

export function ChatWindow({ chat, currentUserId }: ChatWindowProps) {
  const history = useChatMessages(chat.chatId);
  const send = useSendMessage(chat.chatId, currentUserId);
  useMarkChatOpened(chat.chatId);

  return (
    <section aria-label={`Чат: ${chatTitle(chat)}`} className="flex min-h-0 flex-1 flex-col">
      <ChatHeader chat={chat} />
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
            className="glass-chip rounded-full px-4 py-2 text-small font-semibold text-ink"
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
        />
      )}
      <MessageComposer isDisabled={!history.isSuccess} onSend={send} />
    </section>
  );
}
