import { useEffect, useRef, type RefObject } from 'react';
import { PhotoButton } from '../../components/ui/PhotoButton';
import { useI18n } from '../../lib/i18n/useI18n';
import { useChatDetails } from '../chat-details/useChatDetails';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { ChatSummary } from '../chats/chatsApi';
import { chatPhoto, chatTitle, isChatOnline } from '../chats/chatView';
import { useDismiss } from './useDismiss';

interface CompanionCardProps {
  chat: ChatSummary;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function CompanionCard({ chat, triggerRef, onClose }: CompanionCardProps) {
  const { t } = useI18n();
  const cardRef = useRef<HTMLDivElement>(null);
  const details = useChatDetails(chat.chatId);
  const companion = details.data?.members.find((member) => member.id === chat.companionId);
  const name = chatTitle(chat, t.chats.notes);
  const isOnline = isChatOnline(chat);

  useDismiss(cardRef, triggerRef, onClose);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={t.messages.companionCard}
      className="companion-card"
    >
      <PhotoButton imageUrl={chatPhoto(chat)} name={name}>
        <ChatAvatar chat={chat} size={72} />
      </PhotoButton>
      <div className="grid min-w-0 grid-cols-1 gap-1 text-center">
        <strong className="truncate font-display text-title font-semibold">{name}</strong>
        <span
          data-online={isOnline}
          className="text-body text-muted data-[online=true]:font-semibold data-[online=true]:text-online"
        >
          {isOnline ? t.common.online : chat.presenceStatus}
        </span>
      </div>
      {companion ? (
        <dl className="companion-facts">
          {companion.nickName && (
            <div>
              <dt>{t.messages.companionNickname}</dt>
              <dd>@{companion.nickName}</dd>
            </div>
          )}
          {companion.email && (
            <div>
              <dt>{t.messages.companionEmail}</dt>
              <dd>
                <a href={`mailto:${companion.email}`}>{companion.email}</a>
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="m-0 text-center text-hint text-muted">
          {details.isError ? t.messages.companionFailed : t.chatDetails.loading}
        </p>
      )}
    </div>
  );
}
