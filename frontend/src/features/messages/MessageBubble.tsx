import { useRef, useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { EmojiText } from '../../components/ui/EmojiText';
import { formatMessageTime, parseServerDateTime } from '../../lib/dates';
import { snippet } from './composerTarget';
import { MessageActions } from './MessageActions';
import { messageElementId, type MessageHandlers } from './messageHandlers';
import type { MessageMenuItem } from './MessageMenu';
import type { ChatMessage } from './messagesApi';
import { authorColorClass, isEmojiOnly } from './messageView';
import { MessageStatusLine } from './MessageStatusLine';
import { MessageReactions } from './reactions/MessageReactions';
import { isReactionBlocked, myReaction, nextReaction } from './reactions/reactionRules';
import { useI18n } from '../../lib/i18n/useI18n';

const DOUBLE_CLICK_REACTION = '❤️';

interface MessageBubbleProps {
  message: ChatMessage;
  repliedTo: ChatMessage | undefined;
  currentUserId: number;
  isGroup: boolean;
  showsAuthor: boolean;
  showsStatus: boolean;
  handlers: MessageHandlers;
}

export function MessageBubble({
  message,
  repliedTo,
  currentUserId,
  isGroup,
  showsAuthor,
  showsStatus,
  handlers,
}: MessageBubbleProps) {
  const { t } = useI18n();
  const stackRef = useRef<HTMLDivElement>(null);
  const [hasOpenPopover, setHasOpenPopover] = useState(false);
  const isOwn = message.senderId === currentUserId;
  const isSettled = !message.isPending;
  const myEmoji = myReaction(message.reactions, currentUserId);
  const sentAt = parseServerDateTime(message.createdAt);
  const time = sentAt && <time dateTime={sentAt.toISOString()}>{formatMessageTime(sentAt)}</time>;

  function toggleReaction(emoji: string) {
    if (!isSettled || isReactionBlocked(message.reactions, emoji, isGroup)) {
      return;
    }
    handlers.react(message.id, nextReaction(message.reactions, currentUserId, emoji));
  }

  const menuItems: MessageMenuItem[] = [
    {
      label: t.messages.copyText,
      onSelect: () => void navigator.clipboard?.writeText(message.content).catch(() => undefined),
    },
    {
      label: message.isPinned ? t.messages.unpin : t.messages.pin,
      onSelect: () => handlers.setPinned(message.id, !message.isPinned),
    },
    ...(isOwn
      ? [
          { label: t.reminders.action, onSelect: () => handlers.remind(message) },
          { label: t.messages.edit, onSelect: () => handlers.edit(message) },
          { label: t.messages.delete, isDanger: true, onSelect: () => handlers.remove(message) },
        ]
      : []),
  ];

  const reactions = (
    <MessageReactions
      reactions={message.reactions}
      currentUserId={currentUserId}
      onToggle={toggleReaction}
    />
  );

  const replyQuote = message.replyToMessageId !== null && (
    <button
      type="button"
      className="message-reply"
      onClick={() => message.replyToMessageId && handlers.jumpTo(message.replyToMessageId)}
    >
      <b>
        {repliedTo
          ? repliedTo.senderId === currentUserId
            ? t.messages.you
            : repliedTo.senderName
          : t.messages.message}
      </b>
      <span>{repliedTo ? snippet(repliedTo.content) : t.messages.missingReply}</span>
    </button>
  );

  return (
    <li
      id={messageElementId(message.id)}
      className="message-row"
      data-own={isOwn}
      data-pending={message.isPending ?? false}
      data-active={hasOpenPopover}
    >
      {!isOwn && <Avatar name={message.senderName} color="personal" size={40} />}
      <div ref={stackRef} className="message-stack">
        <div className="message-body">
          {isEmojiOnly(message.content) && !message.replyToMessageId ? (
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
                if ((event.target as HTMLElement).closest('button')) {
                  return;
                }
                window.getSelection()?.removeAllRanges();
                toggleReaction(DOUBLE_CLICK_REACTION);
              }}
            >
              {showsAuthor && (
                <p
                  className={`m-0 mb-0.75 flex items-baseline gap-3.5 text-label font-[650] ${authorColorClass(message.senderId)}`}
                >
                  <span className="truncate">{message.senderName}</span>
                  {message.isSenderAdmin && (
                    <span className="message-role" title={t.common.adminTitle}>
                      {t.common.admin}
                    </span>
                  )}
                </p>
              )}
              {replyQuote}
              <p className="message-text m-0">
                <EmojiText text={message.content} emojiClassName="inline-emoji" />
              </p>
              <div className="mt-1.5 flex items-end justify-between gap-3">
                {reactions}
                <p className="m-0 ml-auto flex items-center gap-1.25 text-meta opacity-75">
                  {message.editedAt && <span>{t.messages.edited}</span>}
                  {time}
                </p>
              </div>
            </div>
          )}
          {isSettled && (
            <MessageActions
              anchorRef={stackRef}
              isOwn={isOwn}
              isGroup={isGroup}
              reactions={message.reactions}
              myEmoji={myEmoji}
              menuItems={menuItems}
              onReact={toggleReaction}
              onReply={() => handlers.reply(message)}
              onPopoverToggle={setHasOpenPopover}
            />
          )}
        </div>
        {showsStatus && <MessageStatusLine message={message} />}
      </div>
    </li>
  );
}
