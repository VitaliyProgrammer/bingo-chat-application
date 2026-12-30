import './Admin.css';
import '../feedback/Feedback.css';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { TextArea } from '../../components/ui/TextArea';
import { useI18n } from '../../lib/i18n/useI18n';
import { FeedbackCard } from '../feedback/FeedbackCard';
import {
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_STATUSES,
  type Feedback,
  type FeedbackStatus,
} from '../feedback/feedbackApi';
import { fetchFeedbackPage, fetchFeedbackStats, updateFeedback } from './adminApi';

const ADMIN_QUERY_KEY = ['admin', 'feedback'] as const;

export function AdminDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [page, setPage] = useState(0);
  const stats = useQuery({
    queryKey: [...ADMIN_QUERY_KEY, 'stats'],
    queryFn: fetchFeedbackStats,
  });
  const feedbackPage = useQuery({
    queryKey: [...ADMIN_QUERY_KEY, 'page', page],
    queryFn: () => fetchFeedbackPage(page),
    placeholderData: keepPreviousData,
  });

  const totalPages = Math.max(feedbackPage.data?.totalPages ?? 1, 1);

  return (
    <ModalDialog
      title={t.admin.title}
      subtitle={t.admin.subtitle(stats.data?.pendingFeedbackCount ?? 0)}
      className="admin-dialog"
      onClose={onClose}
    >
      {feedbackPage.isPending && <p className="feedback-note">{t.admin.loading}</p>}
      {feedbackPage.isError && <p className="feedback-note">{t.admin.loadFailed}</p>}
      {feedbackPage.isSuccess && feedbackPage.data.feedback.length === 0 && (
        <p className="feedback-note">{t.admin.empty}</p>
      )}
      {feedbackPage.isSuccess && feedbackPage.data.feedback.length > 0 && (
        <>
          <ul className="feedback-list" aria-busy={feedbackPage.isPlaceholderData}>
            {feedbackPage.data.feedback.map((feedback) => (
              <li key={feedback.id}>
                <FeedbackCard feedback={feedback} showsEmail>
                  <AdminReplyForm feedback={feedback} />
                </FeedbackCard>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav className="admin-pages" aria-label={t.admin.page(page + 1, totalPages)}>
              <button
                type="button"
                className="admin-page-button"
                aria-label={t.admin.previous}
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
              >
                ←
              </button>
              <span>{t.admin.page(page + 1, totalPages)}</span>
              <button
                type="button"
                className="admin-page-button"
                aria-label={t.admin.next}
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                →
              </button>
            </nav>
          )}
        </>
      )}
    </ModalDialog>
  );
}

function AdminReplyForm({ feedback }: { feedback: Feedback }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<FeedbackStatus>(feedback.status);
  const [reply, setReply] = useState(feedback.adminReply ?? '');

  const save = useMutation({
    mutationFn: () =>
      updateFeedback(feedback.id, { status, adminReply: reply.trim() ? reply.trim() : null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEY }),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <form className="admin-reply" noValidate onSubmit={submit}>
      <label className="admin-status">
        <span>{t.admin.status}</span>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as FeedbackStatus)}
        >
          {FEEDBACK_STATUSES.map((option) => (
            <option key={option} value={option}>
              {t.feedback.statuses[option]}
            </option>
          ))}
        </select>
      </label>
      <TextArea
        label={t.admin.reply}
        placeholder={t.admin.replyPlaceholder}
        value={reply}
        rows={2}
        maxLength={FEEDBACK_MAX_LENGTH}
        onChange={(event) => setReply(event.target.value)}
      />
      <div className="admin-reply-actions">
        <span role="status" className="admin-reply-state">
          {save.isSuccess && t.admin.saved}
          {save.isError && t.admin.saveFailed}
        </span>
        <button type="submit" className="admin-save" disabled={save.isPending}>
          {save.isPending ? t.admin.saving : t.admin.save}
        </button>
      </div>
    </form>
  );
}
