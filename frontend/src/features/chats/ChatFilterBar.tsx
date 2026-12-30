import { CHAT_FILTERS, type ChatFilter } from './chatView';
import { useI18n } from '../../lib/i18n/useI18n';

interface ChatFilterBarProps {
  value: ChatFilter;
  unreadChatCount: number;
  onChange: (filter: ChatFilter) => void;
}

export function ChatFilterBar({ value, unreadChatCount, onChange }: ChatFilterBarProps) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t.chats.filtersLabel} className="flex gap-1.5 px-4.5 pb-2.5">
      {CHAT_FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === value}
          className="rounded-full border border-transparent px-3.25 py-1.75 text-label font-semibold text-muted transition-colors aria-pressed:border-border aria-pressed:bg-glass-active aria-pressed:text-ink"
          onClick={() => onChange(filter)}
        >
          {filter === 'unread' && unreadChatCount > 0
            ? `${t.chats.filters[filter]} · ${unreadChatCount}`
            : t.chats.filters[filter]}
        </button>
      ))}
    </div>
  );
}
