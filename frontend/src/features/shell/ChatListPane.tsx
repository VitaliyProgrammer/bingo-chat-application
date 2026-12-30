import type { Ref } from 'react';
import brandInlineUrl from '../../assets/logo/brand-inline.webp';
import { ThemesHint } from '../appearance/ThemesHint';
import { ChatsPanel } from '../chats/ChatsPanel';
import { APP_MENU_ID } from './AppMenu';
import { useI18n } from '../../lib/i18n/useI18n';

interface ChatListPaneProps {
  isMenuOpen: boolean;
  menuToggleRef: Ref<HTMLButtonElement>;
  onOpenMenu: () => void;
  isThemesHintVisible: boolean;
  onShowThemes: () => void;
  onDismissThemesHint: () => void;
  selectedChatId: number | null;
  onSelectChat: (chatId: number) => void;
  onGoHome: () => void;
  newChatButtonRef: Ref<HTMLButtonElement>;
  onNewChat: () => void;
}

export function ChatListPane({
  isMenuOpen,
  menuToggleRef,
  onOpenMenu,
  isThemesHintVisible,
  onShowThemes,
  onDismissThemesHint,
  selectedChatId,
  onSelectChat,
  onGoHome,
  newChatButtonRef,
  onNewChat,
}: ChatListPaneProps) {
  const { t } = useI18n();
  return (
    <aside aria-label={t.shell.chatListLabel} className="chat-list-pane">
      <div className="flex items-start gap-2.5 px-4.5 pt-4 pb-3.5">
        <button
          ref={menuToggleRef}
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls={APP_MENU_ID}
          aria-label={isMenuOpen ? t.menu.close : t.menu.open}
          className={`glass-chip grid size-10 shrink-0 place-items-center rounded-button text-ink aria-expanded:text-accent-text ${
            isThemesHintVisible ? 'menu-toggle-hint' : ''
          }`}
          onClick={onOpenMenu}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={t.menu.home}
          className="flex h-10 min-w-0 items-start rounded-button"
          onClick={onGoHome}
        >
          <img
            src={brandInlineUrl}
            alt=""
            width={649}
            height={130}
            className="h-auto max-h-[43px] w-auto max-w-full min-w-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)]"
          />
        </button>
        <h1 className="sr-only">{t.chats.listLabel}</h1>
        <button
          ref={newChatButtonRef}
          type="button"
          aria-label={t.newChat.button}
          title={t.newChat.button}
          className="glass-chip ml-auto grid size-10 shrink-0 place-items-center rounded-button text-ink"
          onClick={onNewChat}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      {isThemesHintVisible && (
        <ThemesHint onShowThemes={onShowThemes} onDismiss={onDismissThemesHint} />
      )}
      <ChatsPanel selectedChatId={selectedChatId} onSelectChat={onSelectChat} />
    </aside>
  );
}
