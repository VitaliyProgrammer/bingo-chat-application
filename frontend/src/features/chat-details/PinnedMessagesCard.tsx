import { formatMessageTime, parseServerDateTime } from '../../lib/dates';
import { snippet } from '../messages/composerTarget';
import { scrollToMessage } from '../messages/messageHandlers';
import { useChatMessages } from '../messages/useChatMessages';

interface PinnedMessagesCardProps {
  chatId: number;
}

export function PinnedMessagesCard({ chatId }: PinnedMessagesCardProps) {
  const history = useChatMessages(chatId);
  const pinnedMessages = (history.data ?? []).filter((message) => message.isPinned).reverse();

  return (
    <section className="side-card glass-chip">
      <h3>Закріплені · {pinnedMessages.length}</h3>
      {pinnedMessages.length === 0 ? (
        <p className="side-card-note">Поки нічого не закріплено.</p>
      ) : (
        <ul className="pinned-list">
          {pinnedMessages.map((message) => {
            const sentAt = parseServerDateTime(message.createdAt);
            return (
              <li key={message.id}>
                <button
                  type="button"
                  className="side-action"
                  onClick={() => scrollToMessage(message.id)}
                >
                  <span className="min-w-0 flex-1 truncate">{snippet(message.content)}</span>
                  {sentAt && <time className="side-action-time">{formatMessageTime(sentAt)}</time>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
