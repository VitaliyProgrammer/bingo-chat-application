import { typingText } from './typingText';

export function TypingIndicator({ names }: { names: string[] }) {
  const text = typingText(names);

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
