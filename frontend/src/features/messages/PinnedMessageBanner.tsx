import { snippet } from './composerTarget';
import type { ChatMessage } from './messagesApi';
import { useI18n } from '../../lib/i18n/useI18n';

interface PinnedMessageBannerProps {
  message: ChatMessage;
  onOpen: () => void;
}

export function PinnedMessageBanner({ message, onOpen }: PinnedMessageBannerProps) {
  const { t } = useI18n();
  return (
    <button type="button" className="pinned-banner glass-chip" onClick={onOpen}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 4h6l-1 6 4 3H6l4-3zM12 13v7" />
      </svg>
      <b className="font-semibold text-accent-text">{t.messages.pinned}</b>
      <span className="min-w-0 flex-1 truncate text-left">{snippet(message.content)}</span>
    </button>
  );
}
