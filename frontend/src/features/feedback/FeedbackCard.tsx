import type { ReactNode } from 'react';
import { formatShortDate, parseServerDateTime } from '../../lib/dates';
import { useI18n } from '../../lib/i18n/useI18n';
import type { Feedback } from './feedbackApi';

interface FeedbackCardProps {
  feedback: Feedback;
  showsEmail?: boolean;
  children?: ReactNode;
}

export function FeedbackCard({ feedback, showsEmail = false, children }: FeedbackCardProps) {
  const { t } = useI18n();
  const createdAt = parseServerDateTime(feedback.createdAt);

  return (
    <article className="feedback-card">
      <header className="feedback-card-head">
        <span className="feedback-chip">{t.feedback.types[feedback.type]}</span>
        <span className="feedback-chip" data-status={feedback.status}>
          {t.feedback.statuses[feedback.status]}
        </span>
        {showsEmail && <span className="feedback-email">{feedback.email}</span>}
        {createdAt && (
          <time className="feedback-date" dateTime={createdAt.toISOString()}>
            {formatShortDate(createdAt)}
          </time>
        )}
      </header>
      <p className="feedback-message">{feedback.message}</p>
      {feedback.adminReply && (
        <div className="feedback-reply">
          <b>{t.feedback.reply}</b>
          <p>{feedback.adminReply}</p>
        </div>
      )}
      {children}
    </article>
  );
}
