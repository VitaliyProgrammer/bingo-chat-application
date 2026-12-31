import { snippet, type ComposerTarget } from './composerTarget';
import { useI18n } from '../../lib/i18n/useI18n';

interface ComposerTargetBannerProps {
  target: ComposerTarget;
  onCancel: () => void;
}

export function ComposerTargetBanner({ target, onCancel }: ComposerTargetBannerProps) {
  const { t } = useI18n();
  const isEdit = target.kind === 'edit';

  return (
    <div className="composer-target">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isEdit ? (
          <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
        ) : (
          <>
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10a6 6 0 0 1 6 6v4" />
          </>
        )}
      </svg>
      <p className="m-0 grid min-w-0 grid-cols-1 flex-1">
        <b className="truncate text-preview font-semibold text-accent-text">
          {isEdit ? t.messages.editing : t.messages.replyTo(target.message.senderName)}
        </b>
        <span className="truncate text-preview text-muted">{snippet(target.message.content)}</span>
      </p>
      <button
        type="button"
        className="action-button"
        aria-label={isEdit ? t.messages.cancelEdit : t.messages.cancelReply}
        onClick={onCancel}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );
}
