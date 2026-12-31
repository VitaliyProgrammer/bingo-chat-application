import { useCallback, useRef, useState } from 'react';
import { PhotoButton } from '../../components/ui/PhotoButton';
import { fullName } from '../../lib/names';
import type { CurrentUser } from '../auth/authApi';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatPhoto, chatTitle, isChatOnline } from '../chats/chatView';
import type { Messages } from '../../lib/i18n/messages/uk';
import { useI18n } from '../../lib/i18n/useI18n';
import { CompanionCard } from './CompanionCard';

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
  const { t } = useI18n();
  const isOnline = isChatOnline(chat);
  const kind = chatKind(chat);
  const isDemoRoom = currentUser.demo && kind === 'group';
  const title = isDemoRoom ? fullName(currentUser) : chatTitle(chat, t.chats.notes);
  const subtitle = isDemoRoom ? chatTitle(chat, t.chats.notes) : subtitleFor(chat, t);
  const identityRef = useRef<HTMLButtonElement>(null);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const closeCard = useCallback(() => setIsCardOpen(false), []);

  return (
    <header className="flex items-center gap-3.5 border-b border-divider px-5 py-3.5">
      <PhotoButton imageUrl={chatPhoto(chat)} name={chatTitle(chat, t.chats.notes)}>
        <ChatAvatar chat={chat} size={46} />
      </PhotoButton>
      {kind === 'person' ? (
        <div className="header-identity">
          <ChatIdentity title={title} subtitle={subtitle} isOnline={isOnline} />
          <button
            ref={identityRef}
            type="button"
            aria-label={t.messages.companionOpen}
            aria-expanded={isCardOpen}
            aria-haspopup="dialog"
            className="header-identity-button"
            onClick={() => setIsCardOpen((isOpen) => !isOpen)}
          />
          {isCardOpen && <CompanionCard chat={chat} triggerRef={identityRef} onClose={closeCard} />}
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <ChatIdentity title={title} subtitle={subtitle} isOnline={isOnline} />
        </div>
      )}
      <button
        type="button"
        aria-label={t.chatDetails.toggle}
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

interface ChatIdentityProps {
  title: string;
  subtitle: string;
  isOnline: boolean;
}

function ChatIdentity({ title, subtitle, isOnline }: ChatIdentityProps) {
  return (
    <>
      <h2 className="m-0 truncate font-display text-title leading-tight font-semibold">{title}</h2>
      <p
        data-online={isOnline}
        className="m-0 mt-1 truncate text-body text-muted data-[online=true]:font-semibold data-[online=true]:text-online"
      >
        {subtitle}
      </p>
    </>
  );
}

function subtitleFor(chat: ChatSummary, t: Messages) {
  const kind = chatKind(chat);
  if (kind === 'notes') {
    return t.chats.personalNotes;
  }
  if (kind === 'group') {
    return chat.isPrivate ? t.chats.privateGroup : t.chats.publicGroup;
  }
  return isChatOnline(chat) ? t.common.online : (chat.presenceStatus ?? '');
}
