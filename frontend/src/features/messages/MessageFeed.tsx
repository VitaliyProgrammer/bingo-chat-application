import { useLayoutEffect, useMemo, useRef } from 'react';
import type { ChatMessage } from './messagesApi';
import { MessageBubble } from './MessageBubble';
import type { MessageHandlers } from './messageHandlers';
import { groupByDay, lastOwnMessageId } from './messageView';
import { useI18n } from '../../lib/i18n/useI18n';

const LOAD_OLDER_THRESHOLD_PX = 120;
const STICK_TO_BOTTOM_THRESHOLD_PX = 80;

interface MessageFeedProps {
  messages: ChatMessage[];
  currentUserId: number;
  isGroup: boolean;
  hasOlder: boolean;
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
  handlers: MessageHandlers;
}

export function MessageFeed({
  messages,
  currentUserId,
  isGroup,
  hasOlder,
  isLoadingOlder,
  onLoadOlder,
  handlers,
}: MessageFeedProps) {
  const { t } = useI18n();
  const feedRef = useRef<HTMLDivElement>(null);
  const heightBeforeOlderRef = useRef<number | null>(null);
  const isNearBottomRef = useRef(true);
  const statusMessageId = lastOwnMessageId(messages, currentUserId);
  const messagesById = useMemo(
    () => new Map(messages.map((message) => [message.id, message])),
    [messages],
  );
  const newestMessage = messages.at(-1);

  useLayoutEffect(() => {
    const feed = feedRef.current;
    if (!feed) {
      return;
    }
    if (heightBeforeOlderRef.current !== null) {
      feed.scrollTop += feed.scrollHeight - heightBeforeOlderRef.current;
      heightBeforeOlderRef.current = null;
      return;
    }
    if (isNearBottomRef.current || newestMessage?.senderId === currentUserId) {
      feed.scrollTop = feed.scrollHeight;
    }
  }, [messages, newestMessage, currentUserId]);

  function handleScroll() {
    const feed = feedRef.current;
    if (!feed) {
      return;
    }
    const distanceToBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    isNearBottomRef.current = distanceToBottom < STICK_TO_BOTTOM_THRESHOLD_PX;

    if (feed.scrollTop < LOAD_OLDER_THRESHOLD_PX && hasOlder && !isLoadingOlder) {
      heightBeforeOlderRef.current = feed.scrollHeight;
      onLoadOlder();
    }
  }

  if (messages.length === 0) {
    return (
      <div className="grid flex-1 place-items-center p-7.5 text-center text-muted">
        {t.messages.empty}
      </div>
    );
  }

  return (
    <div ref={feedRef} className="message-feed" onScroll={handleScroll}>
      {isLoadingOlder && (
        <p role="status" className="m-0 self-center text-small text-muted">
          {t.messages.loadingOlder}
        </p>
      )}
      {groupByDay(messages).map((day) => (
        <section key={day.key} aria-label={day.label} className="flex flex-col gap-4">
          <h3 className="glass-chip m-0 self-center rounded-full px-3.5 py-1.25 text-separator font-semibold text-muted">
            {day.label}
          </h3>
          <ol className="m-0 flex list-none flex-col gap-4 p-0">
            {day.messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                repliedTo={
                  message.replyToMessageId === null
                    ? undefined
                    : messagesById.get(message.replyToMessageId)
                }
                currentUserId={currentUserId}
                isGroup={isGroup}
                handlers={handlers}
                showsAuthor={isGroup && message.senderId !== currentUserId}
                showsStatus={message.id === statusMessageId}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
