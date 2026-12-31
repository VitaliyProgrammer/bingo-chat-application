import './AppShell.css';
import { useRef, useState } from 'react';
import type { CurrentUser } from '../auth/authApi';
import { SidePanel } from '../chat-details/SidePanel';
import { useChatList } from '../chats/useChatList';
import { ChatWindow } from '../messages/ChatWindow';
import { ThemeDialog } from '../appearance/ThemeDialog';
import { AdminDialog } from '../admin/AdminDialog';
import { FeedbackDialog } from '../feedback/FeedbackDialog';
import { NewChatDialog } from '../new-chat/NewChatDialog';
import { ReminderToasts } from '../reminders/ReminderToasts';
import { SettingsDialog } from '../settings/SettingsDialog';
import { useServerLanguage } from '../settings/useServerLanguage';
import { useThemesHint } from '../appearance/useThemesHint';
import { MessageToasts } from '../realtime/MessageToasts';
import { useMessageFeed } from '../realtime/useMessageFeed';
import { useMessageToasts } from '../realtime/useMessageToasts';
import { usePresenceHeartbeat } from '../realtime/usePresenceHeartbeat';
import { AppMenu } from './AppMenu';
import { ChatListPane } from './ChatListPane';
import { EmptyChatState } from './EmptyChatState';
import { PaneResizer } from './PaneResizer';
import { useAppMenu } from './useAppMenu';
import { LIST_WIDTH, useListWidth } from './useListWidth';
import { useSidePanel } from './useSidePanel';
import { readChatFromLink, useNotificationChat } from './useNotificationChat';
import { useI18n } from '../../lib/i18n/useI18n';

interface AppShellProps {
  user: CurrentUser;
  onLogOut: () => Promise<void>;
}

export function AppShell({ user, onLogOut }: AppShellProps) {
  const { t } = useI18n();
  useServerLanguage();
  const menu = useAppMenu();
  const bodyRef = useRef<HTMLDivElement>(null);
  const listWidth = useListWidth(bodyRef);
  const sidePanel = useSidePanel();
  const [selectedChatId, setSelectedChatId] = useState<number | null>(readChatFromLink);
  useNotificationChat(setSelectedChatId);
  const selectedChat = useChatList().data?.find((chat) => chat.chatId === selectedChatId);
  const messageToasts = useMessageToasts();
  useMessageFeed(selectedChat?.chatId ?? null, {
    currentUserId: user.id,
    onToast: messageToasts.show,
  });
  usePresenceHeartbeat();
  const showsSidePanel = selectedChat !== undefined && sidePanel.isOpen;
  const themesHint = useThemesHint();
  const [isThemeDialogOpen, setIsThemeDialogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'feedback' | 'admin' | null>(null);
  const [hasSeenFeedbackReply, setHasSeenFeedbackReply] = useState(false);
  const hasFeedbackReply = user.unreadFeedbackReplies > 0 && !hasSeenFeedbackReply;
  const newChatButtonRef = useRef<HTMLButtonElement>(null);

  function openChatFromToast(chatId: number) {
    messageToasts.dismissChat(chatId);
    setSelectedChatId(chatId);
  }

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

  function openSection(section: 'feedback' | 'admin') {
    menu.close(false);
    if (section === 'feedback') {
      setHasSeenFeedbackReply(true);
    }
    setActiveSection(section);
  }

  function closeSection() {
    setActiveSection(null);
    menu.toggleRef.current?.focus({ preventScroll: true });
  }

  function closeNewChat() {
    setIsNewChatOpen(false);
    newChatButtonRef.current?.focus({ preventScroll: true });
  }

  function openCreatedChat(chatId: number) {
    setSelectedChatId(chatId);
    setIsNewChatOpen(false);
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
          onOpenSettings={openSettings}
          hasFeedbackReply={hasFeedbackReply}
          onOpenFeedback={() => openSection('feedback')}
          onOpenAdmin={() => openSection('admin')}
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
          newChatButtonRef={newChatButtonRef}
          onNewChat={() => setIsNewChatOpen(true)}
        />
        <PaneResizer
          label={t.shell.listWidth}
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
          <SidePanel
            key={selectedChat.chatId}
            chat={selectedChat}
            currentUserId={user.id}
            isSupport={user.admin}
            isOpen={sidePanel.isOpen}
          />
        )}
        <div
          aria-hidden="true"
          data-open={menu.isOpen}
          className="app-scrim"
          onClick={() => menu.close(false)}
        />
      </div>
      {isThemeDialogOpen && <ThemeDialog onClose={closeThemes} />}
      <ReminderToasts onOpenChat={setSelectedChatId} />
      <MessageToasts
        toasts={messageToasts.toasts}
        onOpen={openChatFromToast}
        onDismiss={messageToasts.dismiss}
      />
      {activeSection === 'feedback' && <FeedbackDialog user={user} onClose={closeSection} />}
      {activeSection === 'admin' && <AdminDialog onClose={closeSection} />}
      {isNewChatOpen && <NewChatDialog onClose={closeNewChat} onCreated={openCreatedChat} />}
      {isSettingsOpen && (
        <SettingsDialog user={user} onClose={closeSettings} onOpenThemes={openThemes} />
      )}
    </div>
  );
}
