import './ChatList.css';
import { useState } from 'react';
import type { ChatSummary } from './chatsApi';
import { ChatFilterBar } from './ChatFilterBar';
import { ChatListItem } from './ChatListItem';
import { ChatSearch } from './ChatSearch';
import { countUnreadChats, visibleChats, type ChatFilter } from './chatView';
import { useChatList } from './useChatList';

const SKELETON_ROWS = 6;

const EMPTY_FILTER_TEXT: Record<ChatFilter, string> = {
  all: 'Чатів поки немає',
  unread: 'Усе прочитано',
  groups: 'Груп поки немає',
};

interface ChatsPanelProps {
  selectedChatId: number | null;
  onSelectChat: (chatId: number) => void;
}

export function ChatsPanel({ selectedChatId, onSelectChat }: ChatsPanelProps) {
  const chatList = useChatList();
  const [searchText, setSearchText] = useState('');
  const [filter, setFilter] = useState<ChatFilter>('all');
  const chats = chatList.data ?? [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatSearch value={searchText} onChange={setSearchText} />
      <ChatFilterBar
        value={filter}
        unreadChatCount={countUnreadChats(chats)}
        onChange={setFilter}
      />
      {chatList.isPending && <ChatListSkeleton />}
      {chatList.isError && <ChatListError onRetry={() => void chatList.refetch()} />}
      {chatList.isSuccess && (
        <ChatList
          chats={visibleChats(chats, filter, searchText)}
          emptyText={emptyTextFor(filter, searchText)}
          selectedChatId={selectedChatId}
          onSelectChat={onSelectChat}
        />
      )}
    </div>
  );
}

interface ChatListProps {
  chats: ChatSummary[];
  emptyText: string;
  selectedChatId: number | null;
  onSelectChat: (chatId: number) => void;
}

function ChatList({ chats, emptyText, selectedChatId, onSelectChat }: ChatListProps) {
  if (chats.length === 0) {
    return <p className="m-0 px-7 py-6 text-center text-preview text-muted">{emptyText}</p>;
  }

  return (
    <ul aria-label="Чати" className="chat-list">
      {chats.map((chat) => (
        <ChatListItem
          key={chat.chatId}
          chat={chat}
          isSelected={chat.chatId === selectedChatId}
          onSelect={onSelectChat}
        />
      ))}
    </ul>
  );
}

function ChatListSkeleton() {
  return (
    <div className="chat-list" aria-busy="true">
      <p role="status" className="sr-only">
        Завантажуємо чати…
      </p>
      {Array.from({ length: SKELETON_ROWS }, (_, row) => (
        <div key={row} className="flex items-center gap-3 px-2.5 py-2.75 motion-safe:animate-pulse">
          <span className="size-12 shrink-0 rounded-full bg-glass-active" />
          <span className="grid flex-1 gap-2">
            <span className="h-3 w-3/5 rounded-full bg-glass-active" />
            <span className="h-3 w-4/5 rounded-full bg-glass-chip" />
          </span>
        </div>
      ))}
    </div>
  );
}

function ChatListError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-3 px-7 py-6 text-center">
      <p className="m-0 text-preview text-muted">Не вдалося завантажити чати.</p>
      <button
        type="button"
        className="glass-chip rounded-full px-4 py-2 text-small font-semibold text-ink"
        onClick={onRetry}
      >
        Спробувати ще
      </button>
    </div>
  );
}

function emptyTextFor(filter: ChatFilter, searchText: string) {
  const trimmed = searchText.trim();
  return trimmed ? `Нічого не знайдено за запитом «${trimmed}»` : EMPTY_FILTER_TEXT[filter];
}
