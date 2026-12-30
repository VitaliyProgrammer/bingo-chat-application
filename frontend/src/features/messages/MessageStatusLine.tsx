import type { ChatMessage } from './messagesApi';
import { useI18n } from '../../lib/i18n/useI18n';

export function MessageStatusLine({ message }: { message: ChatMessage }) {
  const { t } = useI18n();
  if (message.isPending) {
    return (
      <span className="pr-1 text-delivery font-semibold text-muted">{t.messages.sending}</span>
    );
  }
  if (message.status === 'READ') {
    return (
      <span className="inline-flex items-center gap-1.5 pr-1 text-delivery font-semibold text-seen">
        <svg
          width="18.5"
          height="18.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        {t.messages.read}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 pr-1 text-delivery font-semibold text-delivered">
      <svg
        width="18.5"
        height="18.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="-translate-y-px"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      {message.status === 'DELIVERED' ? t.messages.delivered : t.messages.sent}
    </span>
  );
}
