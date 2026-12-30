import './AppShell.css';
import { useRef, useState } from 'react';
import type { CurrentUser } from '../auth/authApi';
import { SidePanel } from '../chat-details/SidePanel';
import { useChatList } from '../chats/useChatList';
import { ChatWindow } from '../messages/ChatWindow';
import { readLanguage, type LanguageCode } from '../../lib/i18n/language';
import { ThemeDialog } from '../appearance/ThemeDialog';
import { SettingsDialog } from '../settings/SettingsDialog';
import { useThemesHint } from '../appearance/useThemesHint';
import { useMessageFeed } from '../realtime/useMessageFeed';
import { AppMenu } from './AppMenu';
import { ChatListPane } from './ChatListPane';
import { EmptyChatState } from './EmptyChatState';
import { PaneResizer } from './PaneResizer';
import { useAppMenu } from './useAppMenu';
import { LIST_WIDTH, useListWidth } from './useListWidth';
import { useSidePanel } from './useSidePanel';

interface AppShellProps {
  user: CurrentUser;
  onLogOut: () => Promise<void>;
}

export function AppShell({ user, onLogOut }: AppShellProps) {
  const menu = useAppMenu();
  const bodyRef = useRef<HTMLDivElement>(null);
  const listWidth = useListWidth(bodyRef);
  const sidePanel = useSidePanel();
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const selectedChat = useChatList().data?.find((chat) => chat.chatId === selectedChatId);
  useMessageFeed(selectedChat?.chatId ?? null);
  const showsSidePanel = selectedChat !== undefined && sidePanel.isOpen;
  const themesHint = useThemesHint();
  const [isThemeDialogOpen, setIsThemeDialogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>(readLanguage);

  function openMenu() {
    themesHint.dismiss();
    menu.open();
  }

  function openThemes() {
    themesHint.dismiss();
    menu.close(false);
    setIsSettingsOpen(false);
    setIsThemeDialogOpen(true);
  }

  function openSettings() {
    menu.close(false);
    setIsSettingsOpen(true);
  }

  function closeSettings() {
    setIsSettingsOpen(false);
    menu.toggleRef.current?.focus({ preventScroll: true });
  }

  function closeThemes() {
    setIsThemeDialogOpen(false);
    menu.toggleRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="app-window">
      <div
        ref={bodyRef}
        className="app-body"
        data-side={showsSidePanel ? 'on' : 'off'}
        style={listWidth.style}
      >
        <AppMenu
          isOpen={menu.isOpen}
          user={user}
          currentItemRef={menu.currentItemRef}
          onClose={menu.close}
          onOpenThemes={openThemes}
          language={language}
          onOpenSettings={openSettings}
          onLogOut={onLogOut}
        />
        <ChatListPane
          isMenuOpen={menu.isOpen}
          menuToggleRef={menu.toggleRef}
          onOpenMenu={openMenu}
          isThemesHintVisible={themesHint.isVisible}
          onShowThemes={openThemes}
          onDismissThemesHint={themesHint.dismiss}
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
            <ChatWindow
              key={selectedChat.chatId}
              chat={selectedChat}
              currentUser={user}
              isSidePanelOpen={sidePanel.isOpen}
              onToggleSidePanel={sidePanel.toggle}
            />
          ) : (
            <EmptyChatState />
          )}
        </main>
        {selectedChat && (
          <SidePanel key={selectedChat.chatId} chat={selectedChat} isOpen={sidePanel.isOpen} />
        )}
        <div
          aria-hidden="true"
          data-open={menu.isOpen}
          className="app-scrim"
          onClick={() => menu.close(false)}
        />
      </div>
      {isThemeDialogOpen && <ThemeDialog onClose={closeThemes} />}
      {isSettingsOpen && (
        <SettingsDialog
          user={user}
          language={language}
          onLanguageChange={setLanguage}
          onClose={closeSettings}
          onOpenThemes={openThemes}
        />
      )}
    </div>
  );
}
