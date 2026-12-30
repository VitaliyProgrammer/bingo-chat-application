import { useEffect, useRef } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';

interface ChatSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function ChatSearch({ value, onChange }: ChatSearchProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function focusOnShortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    window.addEventListener('keydown', focusOnShortcut);
    return () => window.removeEventListener('keydown', focusOnShortcut);
  }, []);

  return (
    <label className="glass-chip mx-4.5 mb-3 flex items-center gap-2.5 rounded-card px-3.5 py-2.75 text-muted focus-within:border-glow">
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <span className="sr-only">{t.chats.search}</span>
      <input
        ref={inputRef}
        type="search"
        aria-keyshortcuts="Control+K"
        value={value}
        placeholder={t.chats.search}
        className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:appearance-none"
        onChange={(event) => onChange(event.target.value)}
      />
      <kbd
        aria-hidden="true"
        className="rounded-[7px] border border-border px-1.5 py-1 font-mono text-kbd leading-none font-semibold text-muted"
      >
        Ctrl K
      </kbd>
    </label>
  );
}
