import { useRef, useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { EmojiText } from '../../components/ui/EmojiText';
import { formatMessageTime, parseServerDateTime } from '../../lib/dates';
import { MessageActions } from './MessageActions';
import type { ChatMessage } from './messagesApi';
import { authorColorClass, isEmojiOnly } from './messageView';
import { MessageStatusLine } from './MessageStatusLine';
import { MessageReactions } from './reactions/MessageReactions';
import { isReactionBlocked, myReaction, nextReaction } from './reactions/reactionRules';

const DOUBLE_CLICK_REACTION = '❤️';

interface MessageBubbleProps {
  message: ChatMessage;
  currentUserId: number;
  isGroup: boolean;
  showsAuthor: boolean;
  showsStatus: boolean;
  onReact: (messageId: number, emoji: string | null) => void;
}

export function MessageBubble({
  message,
  currentUserId,
  isGroup,
  showsAuthor,
  showsStatus,
  onReact,
}: MessageBubbleProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const [isPicking, setIsPicking] = useState(false);
  const isOwn = message.senderId === currentUserId;
  const canReact = !message.isPending;
  const myEmoji = myReaction(message.reactions, currentUserId);
  const sentAt = parseServerDateTime(message.createdAt);
  const time = sentAt && <time dateTime={sentAt.toISOString()}>{formatMessageTime(sentAt)}</time>;

  function toggleReaction(emoji: string) {
    if (!canReact || isReactionBlocked(message.reactions, emoji, isGroup)) {
      return;
    }
    onReact(message.id, nextReaction(message.reactions, currentUserId, emoji));
  }

  const reactions = (
    <MessageReactions
      reactions={message.reactions}
      currentUserId={currentUserId}
      onToggle={toggleReaction}
    />
  );

  return (
    <li
      className="message-row"
      data-own={isOwn}
      data-pending={message.isPending ?? false}
      data-picking={isPicking}
    >
      {!isOwn && <Avatar name={message.senderName} color="personal" size={40} />}
      <div ref={stackRef} className="message-stack">
        {isEmojiOnly(message.content) ? (
          <>
            <p
              className="big-emoji m-0"
              onDoubleClick={() => toggleReaction(DOUBLE_CLICK_REACTION)}
            >
              {message.content.trim()}
            </p>
            {reactions}
            <span className="justify-self-start rounded-full bg-bubble-in px-2.25 py-0.5 text-caption text-muted">
              {time}
            </span>
          </>
        ) : (
          <div
            className="message-bubble"
            onDoubleClick={(event) => {
              window.getSelection()?.removeAllRanges();
              event.preventDefault();
              toggleReaction(DOUBLE_CLICK_REACTION);
            }}
          >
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
              <EmojiText text={message.content} emojiClassName="inline-emoji" />
            </p>
            <div className="mt-1.5 flex items-end justify-between gap-3">
              {reactions}
              <p className="m-0 ml-auto flex items-center gap-1.25 text-meta opacity-75">
                {message.editedAt && <span>змінено</span>}
                {time}
              </p>
            </div>
          </div>
        )}
        {canReact && (
          <MessageActions
            anchorRef={stackRef}
            isOwn={isOwn}
            isGroup={isGroup}
            reactions={message.reactions}
            myEmoji={myEmoji}
            onReact={toggleReaction}
            onPickerToggle={setIsPicking}
          />
        )}
        {showsStatus && <MessageStatusLine message={message} />}
      </div>
    </li>
  );
}
