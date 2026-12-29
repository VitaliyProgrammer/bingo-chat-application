import { EmojiText } from '../../components/ui/EmojiText';
import { UnreadBadge } from '../../components/ui/UnreadBadge';
import { formatChatTime, parseServerDateTime } from '../../lib/dates';
import { ChatAvatar } from './ChatAvatar';
import type { ChatSummary } from './chatsApi';
import { chatTitle, isChatOnline } from './chatView';

interface ChatListItemProps {
  chat: ChatSummary;
  isSelected: boolean;
  onSelect: (chatId: number) => void;
}

export function ChatListItem({ chat, isSelected, onSelect }: ChatListItemProps) {
  const title = chatTitle(chat);
  const lastActivity = parseServerDateTime(chat.lastActivityTime);
  const isOnline = isChatOnline(chat);

  return (
    <li>
      <button
        type="button"
        aria-current={isSelected || undefined}
        className="chat-list-item"
        onClick={() => onSelect(chat.chatId)}
      >
        <ChatAvatar chat={chat} />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate font-[650]">{title}</span>
            {lastActivity && (
              <time
                dateTime={lastActivity.toISOString()}
                className="shrink-0 text-small text-faint"
              >
                {formatChatTime(lastActivity)}
              </time>
            )}
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-preview text-muted">
              {chat.lastMessage ? (
                <EmojiText text={chat.lastMessage} emojiClassName="preview-emoji" />
              ) : (
                'Повідомлень ще немає'
              )}
            </span>
            {chat.unreadCount > 0 && <UnreadBadge count={chat.unreadCount} />}
          </span>
        </span>
        {isOnline && <span className="sr-only">, у мережі</span>}
      </button>
    </li>
  );
}
