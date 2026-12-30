import { useI18n } from '../../lib/i18n/useI18n';
import { typingText } from './typingText';

export function TypingIndicator({ names }: { names: string[] }) {
  const { t } = useI18n();
  const text = typingText(names, t.typing);

  return (
    <p role="status" aria-live="polite" className="typing-line m-0">
      {text && (
        <>
          <span className="typing-dots glass-chip" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {text}
        </>
      )}
    </p>
  );
}
