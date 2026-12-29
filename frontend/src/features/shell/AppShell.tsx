import './AppShell.css';
import { useRef, useState } from 'react';
import type { CurrentUser } from '../auth/authApi';
import { useChatList } from '../chats/useChatList';
import { ChatWindow } from '../messages/ChatWindow';
import { useMessageFeed } from '../realtime/useMessageFeed';
import { AppMenu } from './AppMenu';
import { ChatListPane } from './ChatListPane';
import { EmptyChatState } from './EmptyChatState';
import { PaneResizer } from './PaneResizer';
import { useAppMenu } from './useAppMenu';
import { LIST_WIDTH, useListWidth } from './useListWidth';

interface AppShellProps {
  user: CurrentUser;
  onLogOut: () => Promise<void>;
}

export function AppShell({ user, onLogOut }: AppShellProps) {
  const menu = useAppMenu();
  const bodyRef = useRef<HTMLDivElement>(null);
  const listWidth = useListWidth(bodyRef);
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const selectedChat = useChatList().data?.find((chat) => chat.chatId === selectedChatId);
  useMessageFeed(selectedChat?.chatId ?? null);

  return (
    <div className="app-window">
      <div ref={bodyRef} className="app-body" style={listWidth.style}>
        <AppMenu
          isOpen={menu.isOpen}
          user={user}
          currentItemRef={menu.currentItemRef}
          onClose={menu.close}
          onLogOut={onLogOut}
        />
        <ChatListPane
          isMenuOpen={menu.isOpen}
          menuToggleRef={menu.toggleRef}
          onOpenMenu={menu.open}
          selectedChatId={selectedChatId}
          onSelectChat={setSelectedChatId}
          onGoHome={() => setSelectedChatId(null)}
        />
        <PaneResizer
          label="Ширина списку чатів"
          min={LIST_WIDTH.min}
          max={LIST_WIDTH.max}
          value={listWidth.width}
          getStartWidth={listWidth.currentWidth}
          onResize={listWidth.resize}
          onResizeEnd={listWidth.commit}
          onReset={listWidth.reset}
        />
        <main className="app-main">
          {selectedChat ? (
            <ChatWindow key={selectedChat.chatId} chat={selectedChat} currentUser={user} />
          ) : (
            <EmptyChatState />
          )}
        </main>
        <div
          aria-hidden="true"
          data-open={menu.isOpen}
          className="app-scrim"
          onClick={() => menu.close(false)}
        />
      </div>
    </div>
  );
}
