import './MessageToasts.css';
import { useEffect } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { EmojiText } from '../../components/ui/EmojiText';
import { useI18n } from '../../lib/i18n/useI18n';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { MessageToast } from './useMessageToasts';

const VISIBLE_MILLIS = 6000;
const PREVIEW_LENGTH = 90;
const AVATAR_SIZE = 44;

interface MessageToastsProps {
  toasts: MessageToast[];
  onOpen: (chatId: number) => void;
  onDismiss: (messageId: number) => void;
}

export function MessageToasts({ toasts, onOpen, onDismiss }: MessageToastsProps) {
  const { t } = useI18n();

  return (
    <section aria-label={t.messageToasts.label} aria-live="polite" className="message-toasts">
      {toasts.map((toast) => (
        <MessageToastCard
          key={toast.messageId}
          toast={toast}
          onOpen={onOpen}
          onDismiss={onDismiss}
        />
      ))}
    </section>
  );
}

interface MessageToastCardProps {
  toast: MessageToast;
  onOpen: (chatId: number) => void;
  onDismiss: (messageId: number) => void;
}

function MessageToastCard({ toast, onOpen, onDismiss }: MessageToastCardProps) {
  const { t } = useI18n();

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.messageId), VISIBLE_MILLIS);
    return () => window.clearTimeout(timer);
  }, [toast.messageId, onDismiss]);

  return (
    <article className="message-toast">
      <button
        type="button"
        className="message-toast-open"
        aria-label={t.messageToasts.open(toast.title)}
        onClick={() => onOpen(toast.chatId)}
      />
      <div className="message-toast-body">
        {toast.chat ? (
          <ChatAvatar chat={toast.chat} size={AVATAR_SIZE} />
        ) : (
          <Avatar name={toast.title} color="personal" size={AVATAR_SIZE} />
        )}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-0.5">
          <b className="truncate text-body">{toast.title}</b>
          <p className="message-toast-text">
            <EmojiText text={preview(toast.body)} emojiClassName="inline-emoji" />
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-label={t.messageToasts.dismiss}
        className="message-toast-close"
        onClick={() => onDismiss(toast.messageId)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </article>
  );
}

function preview(content: string) {
  return content.length > PREVIEW_LENGTH ? `${content.slice(0, PREVIEW_LENGTH)}…` : content;
}
