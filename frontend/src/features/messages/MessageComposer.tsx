import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ComposerEmojiPicker } from './ComposerEmojiPicker';
import { ComposerTargetBanner } from './ComposerTargetBanner';
import type { ComposerTarget } from './composerTarget';
import { MESSAGE_MAX_LENGTH } from './messagesApi';
import { rememberReaction } from './reactions/recentReactions';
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
  const fieldBoxRef = useRef<HTMLLabelElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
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

  function insertEmoji(emoji: string) {
    const field = fieldRef.current;
    const start = field?.selectionStart ?? draft.length;
    const end = field?.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + emoji + draft.slice(end);
    if (next.length > MESSAGE_MAX_LENGTH) {
      return;
    }
    const caret = start + emoji.length;
    setDraft(next);
    rememberReaction(emoji);
    onTyping();
    requestAnimationFrame(() => {
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(caret, caret);
    });
  }

  function closeEmojiPicker(returnFocus: boolean) {
    setIsEmojiOpen(false);
    if (returnFocus) {
      fieldRef.current?.focus();
    }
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
    if (event.key === 'Escape' && isEmojiOpen) {
      event.preventDefault();
      setIsEmojiOpen(false);
      return;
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
        <label
          ref={fieldBoxRef}
          className="glass-chip flex min-h-14 flex-1 items-center gap-2.5 rounded-[28px] py-1.5 pr-2 pl-4.5 focus-within:border-glow"
        >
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
          <button
            ref={emojiButtonRef}
            type="button"
            className="composer-emoji-button"
            aria-label={t.messages.emoji}
            aria-haspopup="dialog"
            aria-expanded={isEmojiOpen}
            onClick={() => setIsEmojiOpen((isOpen) => !isOpen)}
          >
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
            </svg>
          </button>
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
            <g fill="currentColor" stroke="currentColor" strokeWidth="0.6" strokeLinejoin="round">
              <path d="M21.8 2.2 1.6 9.8l8.5 2.7z" />
              <path d="M21.8 2.2 11.5 13.9l2.7 8.5z" />
            </g>
          </svg>
        </button>
      </div>
      <p className="m-0 flex gap-3 text-footnote text-faint">
        <span className="flex-1 px-2">{t.messages.keyboardHint}</span>
        <span className="flex w-14 flex-none justify-center whitespace-nowrap tabular-nums">
          {draft.length} / {MESSAGE_MAX_LENGTH}
        </span>
      </p>
      {isEmojiOpen && (
        <ComposerEmojiPicker
          anchorRef={fieldBoxRef}
          triggerRef={emojiButtonRef}
          onPick={insertEmoji}
          onClose={closeEmojiPicker}
        />
      )}
    </form>
  );
}
