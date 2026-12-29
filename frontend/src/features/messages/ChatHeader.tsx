import { fullName } from '../../lib/names';
import type { CurrentUser } from '../auth/authApi';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatTitle, isChatOnline } from '../chats/chatView';

interface ChatHeaderProps {
  chat: ChatSummary;
  currentUser: CurrentUser;
  isSidePanelOpen: boolean;
  onToggleSidePanel: () => void;
}

export function ChatHeader({
  chat,
  currentUser,
  isSidePanelOpen,
  onToggleSidePanel,
}: ChatHeaderProps) {
  const isOnline = isChatOnline(chat);
  const isDemoRoom = currentUser.demo && chatKind(chat) === 'group';

  return (
    <header className="flex items-center gap-3.5 border-b border-divider px-5 py-3.5">
      <ChatAvatar chat={chat} size={46} />
      <div className="min-w-0 flex-1">
        <h2 className="m-0 truncate font-display text-title leading-tight font-semibold">
          {isDemoRoom ? fullName(currentUser) : chatTitle(chat)}
        </h2>
        <p
          data-online={isOnline}
          className="m-0 mt-1 truncate text-status text-muted data-[online=true]:font-semibold data-[online=true]:text-online"
        >
          {isDemoRoom ? chatTitle(chat) : subtitleFor(chat)}
        </p>
      </div>
      <button
        type="button"
        aria-label="Показати або сховати панель деталей"
        aria-pressed={isSidePanelOpen}
        className="side-panel-toggle glass-chip grid size-10 shrink-0 place-items-center rounded-button text-muted hover:text-ink aria-pressed:text-accent-text"
        onClick={onToggleSidePanel}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M15 4v16" />
        </svg>
      </button>
    </header>
  );
}

function subtitleFor(chat: ChatSummary) {
  const kind = chatKind(chat);
  if (kind === 'notes') {
    return 'Особисті нотатки';
  }
  if (kind === 'group') {
    return chat.isPrivate ? 'Приватна група' : 'Публічна група';
  }
  return isChatOnline(chat) ? 'онлайн' : (chat.presenceStatus ?? '');
}
