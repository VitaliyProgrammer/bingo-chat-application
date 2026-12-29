import { Avatar, type AvatarColor } from '../../components/ui/Avatar';
import { UnreadBadge } from '../../components/ui/UnreadBadge';
import { formatChatTime, parseServerDateTime } from '../../lib/dates';
import type { ChatSummary } from './chatsApi';
import { chatKind, chatTitle, type ChatKind } from './chatView';

const AVATAR_COLOR: Record<ChatKind, AvatarColor> = {
  notes: 'muted',
  group: 'theme',
  person: 'personal',
};

interface ChatListItemProps {
  chat: ChatSummary;
  isSelected: boolean;
  onSelect: (chatId: number) => void;
}

export function ChatListItem({ chat, isSelected, onSelect }: ChatListItemProps) {
  const kind = chatKind(chat);
  const title = chatTitle(chat);
  const lastActivity = parseServerDateTime(chat.lastActivityTime);
  const isOnline = kind === 'person' && chat.isOnline;

  return (
    <li>
      <button
        type="button"
        aria-current={isSelected || undefined}
        className="chat-list-item"
        onClick={() => onSelect(chat.chatId)}
      >
        <Avatar
          name={title}
          imageUrl={kind === 'notes' ? null : chat.avatarUrl}
          shape={kind === 'person' ? 'round' : 'square'}
          color={AVATAR_COLOR[kind]}
          isOnline={isOnline}
        />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate font-[650]">{title}</span>
            {lastActivity && (
              <time
                dateTime={lastActivity.toISOString()}
                className="shrink-0 text-caption text-faint"
              >
                {formatChatTime(lastActivity)}
              </time>
            )}
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-preview text-muted">
              {chat.lastMessage || 'Повідомлень ще немає'}
            </span>
            {chat.unreadCount > 0 && <UnreadBadge count={chat.unreadCount} />}
          </span>
        </span>
        {isOnline && <span className="sr-only">, у мережі</span>}
      </button>
    </li>
  );
}
