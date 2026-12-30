import './Reminders.css';
import { useState } from 'react';
import { EmojiText } from '../../components/ui/EmojiText';
import { useI18n } from '../../lib/i18n/useI18n';
import { useStompSubscription } from '../../lib/realtime/useRealtime';
import { announceFirstUnread } from '../../lib/sounds/messageNotifier';
import type { DeliveredReminder } from './remindersApi';

const REMINDER_FEED = '/user/queue/reminders';
const PREVIEW_LENGTH = 120;

interface ReminderToastsProps {
  onOpenChat: (chatId: number) => void;
}

export function ReminderToasts({ onOpenChat }: ReminderToastsProps) {
  const { t } = useI18n();
  const [reminders, setReminders] = useState<DeliveredReminder[]>([]);

  useStompSubscription<DeliveredReminder>(REMINDER_FEED, (reminder) => {
    setReminders((current) =>
      current.some((shown) => shown.messageId === reminder.messageId)
        ? current
        : [...current, reminder],
    );
    announceFirstUnread();
  });

  function dismiss(messageId: number) {
    setReminders((current) => current.filter((reminder) => reminder.messageId !== messageId));
  }

  function open(reminder: DeliveredReminder) {
    dismiss(reminder.messageId);
    onOpenChat(reminder.chatId);
  }

  return (
    <section aria-label={t.reminders.toastsLabel} aria-live="polite" className="reminder-toasts">
      {reminders.map((reminder) => (
        <article key={reminder.messageId} className="reminder-toast glass">
          <span className="reminder-toast-icon" aria-hidden="true">
            ⏰
          </span>
          <div className="grid min-w-0 flex-1 gap-1">
            <b className="text-body">{t.reminders.toastTitle}</b>
            <p className="reminder-toast-text">
              <EmojiText text={preview(reminder.content)} emojiClassName="inline-emoji" />
            </p>
            <button type="button" className="reminder-toast-open" onClick={() => open(reminder)}>
              {t.reminders.open}
            </button>
          </div>
          <button
            type="button"
            aria-label={t.reminders.dismiss}
            className="reminder-toast-close"
            onClick={() => dismiss(reminder.messageId)}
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
      ))}
    </section>
  );
}

function preview(content: string) {
  return content.length > PREVIEW_LENGTH ? `${content.slice(0, PREVIEW_LENGTH)}…` : content;
}
