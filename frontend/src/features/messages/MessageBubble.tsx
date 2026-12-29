import { Avatar } from '../../components/ui/Avatar';
import { formatMessageTime, parseServerDateTime } from '../../lib/dates';
import type { ChatMessage } from './messagesApi';
import { authorColorClass, isEmojiOnly, splitEmoji } from './messageView';
import { MessageStatusLine } from './MessageStatusLine';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  showsAuthor: boolean;
  showsStatus: boolean;
}

export function MessageBubble({ message, isOwn, showsAuthor, showsStatus }: MessageBubbleProps) {
  const sentAt = parseServerDateTime(message.createdAt);
  const time = sentAt && <time dateTime={sentAt.toISOString()}>{formatMessageTime(sentAt)}</time>;

  return (
    <li className="message-row" data-own={isOwn} data-pending={message.isPending ?? false}>
      {!isOwn && <Avatar name={message.senderName} color="personal" size={40} />}
      <div className="message-stack">
        {isEmojiOnly(message.content) ? (
          <>
            <p className="big-emoji m-0">{message.content.trim()}</p>
            <span className="justify-self-start rounded-full bg-bubble-in px-2.25 py-0.5 text-caption text-muted">
              {time}
            </span>
          </>
        ) : (
          <div className="message-bubble">
            {showsAuthor && (
              <p
                className={`m-0 mb-0.75 flex items-baseline gap-3.5 text-label font-[650] ${authorColorClass(message.senderId)}`}
              >
                <span className="truncate">{message.senderName}</span>
                {message.isSenderAdmin && (
                  <span className="message-role" title="Адміністратор групи">
                    адмін
                  </span>
                )}
              </p>
            )}
            <p className="message-text m-0">
              <MessageText text={message.content} />
            </p>
            <p className="m-0 mt-1.5 flex items-center justify-end gap-1.25 text-meta opacity-75">
              {message.editedAt && <span>змінено</span>}
              {time}
            </p>
          </div>
        )}
        {showsStatus && <MessageStatusLine message={message} />}
      </div>
    </li>
  );
}

function MessageText({ text }: { text: string }) {
  return splitEmoji(text).map((part, index) =>
    part.isEmoji ? (
      <span key={index} className="inline-emoji">
        {part.text}
      </span>
    ) : (
      part.text
    ),
  );
}
