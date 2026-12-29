import { CHAT_FILTERS, type ChatFilter } from './chatView';

interface ChatFilterBarProps {
  value: ChatFilter;
  unreadChatCount: number;
  onChange: (filter: ChatFilter) => void;
}

export function ChatFilterBar({ value, unreadChatCount, onChange }: ChatFilterBarProps) {
  return (
    <div role="group" aria-label="Фільтр чатів" className="flex gap-1.5 px-4.5 pb-2.5">
      {CHAT_FILTERS.map((filter) => (
        <button
          key={filter.id}
          type="button"
          aria-pressed={filter.id === value}
          className="rounded-full border border-transparent px-3.25 py-1.75 text-label font-semibold text-muted transition-colors aria-pressed:border-border aria-pressed:bg-glass-active aria-pressed:text-ink"
          onClick={() => onChange(filter.id)}
        >
          {filter.id === 'unread' && unreadChatCount > 0
            ? `${filter.label} · ${unreadChatCount}`
            : filter.label}
        </button>
      ))}
    </div>
  );
}
