import { formatMessageTime, parseServerDateTime } from '../../lib/dates';
import { snippet } from '../messages/composerTarget';
import { scrollToMessage } from '../messages/messageHandlers';
import { useChatMessages } from '../messages/useChatMessages';
import { useI18n } from '../../lib/i18n/useI18n';

interface PinnedMessagesCardProps {
  chatId: number;
}

export function PinnedMessagesCard({ chatId }: PinnedMessagesCardProps) {
  const { t } = useI18n();
  const history = useChatMessages(chatId);
  const pinnedMessages = (history.data ?? []).filter((message) => message.isPinned).reverse();

  return (
    <section className="side-card glass-chip">
      <h3>{t.chatDetails.pinnedCount(pinnedMessages.length)}</h3>
      {pinnedMessages.length === 0 ? (
        <p className="side-card-note">{t.chatDetails.nothingPinned}</p>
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
