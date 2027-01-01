import './Feedback.css';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextArea } from '../../components/ui/TextArea';
import { TextField } from '../../components/ui/TextField';
import { useI18n } from '../../lib/i18n/useI18n';
import type { CurrentUser } from '../auth/authApi';
import {
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_TYPES,
  MY_FEEDBACK_QUERY_KEY,
  fetchMyFeedback,
  sendFeedback,
  type FeedbackType,
} from './feedbackApi';
import { FeedbackCard } from './FeedbackCard';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormErrors {
  email?: string;
  message?: string;
}

interface FeedbackDialogProps {
  user: CurrentUser;
  onClose: () => void;
}

export function FeedbackDialog({ user, onClose }: FeedbackDialogProps) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [type, setType] = useState<FeedbackType>('BUG');
  const [email, setEmail] = useState(user.demo ? '' : user.email);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const history = useQuery({ queryKey: MY_FEEDBACK_QUERY_KEY, queryFn: fetchMyFeedback });

  const send = useMutation({
    mutationFn: sendFeedback,
    onSuccess: async () => {
      setMessage('');
      await queryClient.invalidateQueries({ queryKey: MY_FEEDBACK_QUERY_KEY });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {
      email: EMAIL_PATTERN.test(email.trim()) ? undefined : t.feedback.emailInvalid,
      message: message.trim() ? undefined : t.feedback.messageEmpty,
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.message) {
      return;
    }
    send.mutate({ email: email.trim(), type, message: message.trim() });
  }

  return (
    <ModalDialog
      title={t.feedback.title}
      subtitle={t.feedback.subtitle}
      className="feedback-dialog"
      onClose={onClose}
    >
      <form className="grid gap-4" noValidate onSubmit={submit}>
        <div
          role="group"
          aria-label={t.feedback.typeLabel}
          className="feedback-types"
          data-selected={type}
        >
          <span aria-hidden="true" className="feedback-type-pill" />
          {FEEDBACK_TYPES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === type}
              className="feedback-type"
              onClick={() => setType(option)}
            >
              {t.feedback.types[option]}
            </button>
          ))}
        </div>
        <TextField
          type="email"
          label={t.feedback.email}
          value={email}
          autoComplete="email"
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextArea
          label={t.feedback.message}
          placeholder={t.feedback.messagePlaceholder}
          value={message}
          maxLength={FEEDBACK_MAX_LENGTH}
          error={errors.message}
          data-autofocus
          onChange={(event) => setMessage(event.target.value)}
        />
        {send.isSuccess && !message && (
          <p role="status" className="feedback-sent">
            {t.feedback.sent}
          </p>
        )}
        <FormAlert message={send.isError ? t.feedback.sendFailed : undefined} />
        <SubmitButton isPending={send.isPending}>
          {send.isPending ? t.feedback.sending : t.feedback.send}
        </SubmitButton>
      </form>
      <section aria-labelledby="feedback-history" className="grid gap-2.5">
        <h3 id="feedback-history" className="modal-section-title">
          {t.feedback.history}
        </h3>
        {history.isPending && <p className="feedback-note">{t.feedback.historyLoading}</p>}
        {history.isError && <p className="feedback-note">{t.feedback.historyFailed}</p>}
        {history.isSuccess && history.data.length === 0 && (
          <p className="feedback-note">{t.feedback.historyEmpty}</p>
        )}
        {history.isSuccess && history.data.length > 0 && (
          <ul className="feedback-list">
            {history.data.map((feedback) => (
              <li key={feedback.id}>
                <FeedbackCard feedback={feedback} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </ModalDialog>
  );
}
