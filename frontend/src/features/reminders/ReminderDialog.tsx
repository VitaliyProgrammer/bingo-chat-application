import './Reminders.css';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { formatMoment } from '../../lib/dates';
import { useI18n } from '../../lib/i18n/useI18n';
import type { ChatMessage } from '../messages/messagesApi';
import { quickReminders, toDateTimeInputValue } from './reminderTimes';
import { setReminder } from './remindersApi';

const PREVIEW_LENGTH = 80;

interface ReminderDialogProps {
  message: ChatMessage;
  onClose: () => void;
}

export function ReminderDialog({ message, onClose }: ReminderDialogProps) {
  const { t } = useI18n();
  const [now] = useState(() => new Date());
  const [customValue, setCustomValue] = useState('');
  const [customError, setCustomError] = useState<string | undefined>();

  const saveReminder = useMutation({
    mutationFn: (remindAt: Date) => setReminder(message.id, remindAt),
  });

  function submitCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const remindAt = new Date(customValue);
    if (Number.isNaN(remindAt.getTime()) || remindAt.getTime() <= Date.now()) {
      setCustomError(t.reminders.pastTime);
      return;
    }
    setCustomError(undefined);
    saveReminder.mutate(remindAt);
  }

  const savedAt = saveReminder.isSuccess ? saveReminder.variables : null;

  return (
    <ModalDialog
      title={t.reminders.title}
      subtitle={preview(message.content)}
      className="reminder-dialog"
      onClose={onClose}
    >
      {savedAt ? (
        <div className="grid gap-4">
          <p role="status" className="reminder-saved">
            {t.reminders.saved(formatMoment(savedAt))}
          </p>
          <button
            ref={(button) => button?.focus()}
            type="button"
            className="brand-button p-3.5 text-body font-bold"
            onClick={onClose}
          >
            {t.reminders.done}
          </button>
        </div>
      ) : (
        <form className="grid gap-4" noValidate onSubmit={submitCustom}>
          <section aria-labelledby="reminder-quick" className="grid gap-2">
            <h3 id="reminder-quick" className="modal-section-title">
              {t.reminders.quickLabel}
            </h3>
            <div className="reminder-options">
              {quickReminders(now).map((option, index) => (
                <button
                  key={option.id}
                  type="button"
                  className="reminder-option"
                  disabled={saveReminder.isPending}
                  data-autofocus={index === 0 || undefined}
                  onClick={() => saveReminder.mutate(option.at)}
                >
                  <b>{t.reminders.quick[option.id]}</b>
                  <span>{formatMoment(option.at, now)}</span>
                </button>
              ))}
            </div>
          </section>
          <TextField
            type="datetime-local"
            label={t.reminders.custom}
            value={customValue}
            min={toDateTimeInputValue(now)}
            error={customError}
            onChange={(event) => setCustomValue(event.target.value)}
          />
          <FormAlert message={saveReminder.isError ? t.reminders.failed : undefined} />
          <SubmitButton isPending={saveReminder.isPending} disabled={!customValue}>
            {saveReminder.isPending ? t.reminders.saving : t.reminders.set}
          </SubmitButton>
        </form>
      )}
    </ModalDialog>
  );
}

function preview(content: string) {
  return content.length > PREVIEW_LENGTH ? `${content.slice(0, PREVIEW_LENGTH)}…` : content;
}
