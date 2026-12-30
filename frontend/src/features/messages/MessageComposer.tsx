import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ComposerTargetBanner } from './ComposerTargetBanner';
import type { ComposerTarget } from './composerTarget';
import { MESSAGE_MAX_LENGTH } from './messagesApi';
import { useI18n } from '../../lib/i18n/useI18n';

interface MessageComposerProps {
  isDisabled: boolean;
  initialDraft?: string;
  target: ComposerTarget | null;
  onSend: (content: string) => Promise<unknown>;
  onCancelTarget: () => void;
  onTyping: () => void;
  onTypingStop: () => void;
}

export function MessageComposer({
  isDisabled,
  initialDraft = '',
  target,
  onSend,
  onCancelTarget,
  onTyping,
  onTypingStop,
}: MessageComposerProps) {
  const { t } = useI18n();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState(initialDraft);
  const [hasFailed, setHasFailed] = useState(false);
  const content = draft.trim();
  const canSend = !isDisabled && content.length > 0;

  useEffect(() => {
    if (target) {
      fieldRef.current?.focus();
    }
  }, [target]);

  function submit() {
    if (!canSend) {
      return;
    }
    setDraft('');
    setHasFailed(false);
    onTypingStop();
    onSend(content).catch(() => {
      setDraft((current) => current || content);
      setHasFailed(true);
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
    if (event.key === 'Escape' && target) {
      event.preventDefault();
      onCancelTarget();
    }
  }

  return (
    <form className="grid gap-2 px-4.5 pt-3 pb-4" onSubmit={handleSubmit}>
      {target && <ComposerTargetBanner target={target} onCancel={onCancelTarget} />}
      {hasFailed && (
        <p role="alert" className="m-0 px-2 text-error text-danger">
          {target?.kind === 'edit' ? t.messages.saveFailed : t.messages.sendFailed}{' '}
          {t.messages.checkConnection}
        </p>
      )}
      <div className="flex items-end gap-3">
        <label className="glass-chip flex min-h-14 flex-1 items-center rounded-[28px] px-4.5 py-2 focus-within:border-glow">
          <span className="sr-only">{t.messages.message}</span>
          <textarea
            ref={fieldRef}
            value={draft}
            rows={1}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder={t.messages.placeholder}
            aria-keyshortcuts="Enter"
            className="field-sizing-content max-h-40 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-ink outline-none placeholder:text-faint"
            onChange={(event) => {
              setDraft(event.target.value);
              onTyping();
            }}
            onBlur={onTypingStop}
            onKeyDown={handleKeyDown}
          />
        </label>
        <button
          type="submit"
          className="send-button"
          aria-label={t.messages.send}
          disabled={!canSend}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="translate-y-px"
          >
            <path
              d="M21.6 2.4 2.9 9.9c-.8.3-.8 1.4 0 1.7l5.6 2.1 2.1 5.6c.3.8 1.4.8 1.7 0z"
              fill="currentColor"
            />
          </svg>
        </button>
      </div>
      <p className="m-0 flex gap-3 text-footnote text-faint">
        <span className="flex-1 px-2">{t.messages.keyboardHint}</span>
        <span className="flex w-14 flex-none justify-center whitespace-nowrap tabular-nums">
          {draft.length} / {MESSAGE_MAX_LENGTH}
        </span>
      </p>
    </form>
  );
}
