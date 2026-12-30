import { useCallback, useRef, useState, type RefObject } from 'react';
import { MessageMenu, type MessageMenuItem } from './MessageMenu';
import type { Reaction } from './messagesApi';
import { ReactionPicker } from './reactions/ReactionPicker';
import { useI18n } from '../../lib/i18n/useI18n';

type OpenPopover = 'reactions' | 'menu' | null;

interface MessageActionsProps {
  anchorRef: RefObject<HTMLElement | null>;
  isOwn: boolean;
  isGroup: boolean;
  reactions: Reaction[];
  myEmoji: string | null;
  menuItems: MessageMenuItem[];
  onReact: (emoji: string) => void;
  onReply: () => void;
  onPopoverToggle: (isOpen: boolean) => void;
}

export function MessageActions({
  anchorRef,
  isOwn,
  isGroup,
  reactions,
  myEmoji,
  menuItems,
  onReact,
  onReply,
  onPopoverToggle,
}: MessageActionsProps) {
  const { t } = useI18n();
  const reactButtonRef = useRef<HTMLButtonElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);

  const showPopover = useCallback(
    (popover: OpenPopover) => {
      setOpenPopover(popover);
      onPopoverToggle(popover !== null);
    },
    [onPopoverToggle],
  );

  const closePicker = useCallback(
    (returnFocus: boolean) => {
      showPopover(null);
      if (returnFocus) {
        reactButtonRef.current?.focus({ preventScroll: true });
      }
    },
    [showPopover],
  );

  const closeMenu = useCallback(() => showPopover(null), [showPopover]);

  function toggle(popover: Exclude<OpenPopover, null>) {
    showPopover(openPopover === popover ? null : popover);
  }

  return (
    <div className="message-actions">
      <button
        ref={reactButtonRef}
        type="button"
        className="action-button"
        aria-label={t.messages.addReaction}
        aria-haspopup="dialog"
        aria-expanded={openPopover === 'reactions'}
        onClick={() => toggle('reactions')}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="12" r="8" />
          <path d="M7.8 14a4.2 4.2 0 0 0 6.4 0M8.5 9.5h.01M13.5 9.5h.01" />
          <path d="M19 2v5M16.5 4.5h5" />
        </svg>
      </button>
      <button
        type="button"
        className="action-button"
        aria-label={t.messages.reply}
        onClick={onReply}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10a6 6 0 0 1 6 6v4" />
        </svg>
      </button>
      <button
        ref={moreButtonRef}
        type="button"
        className="action-button"
        aria-label={t.messages.moreActions}
        aria-haspopup="menu"
        aria-expanded={openPopover === 'menu'}
        onClick={() => toggle('menu')}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="19" cy="12" r="1.8" />
        </svg>
      </button>
      {openPopover === 'reactions' && (
        <ReactionPicker
          anchorRef={anchorRef}
          triggerRef={reactButtonRef}
          alignEnd={isOwn}
          reactions={reactions}
          myEmoji={myEmoji}
          isGroup={isGroup}
          onPick={(emoji) => {
            onReact(emoji);
            closePicker(true);
          }}
          onClose={closePicker}
        />
      )}
      {openPopover === 'menu' && (
        <MessageMenu
          anchorRef={anchorRef}
          triggerRef={moreButtonRef}
          alignEnd={isOwn}
          items={menuItems}
          onClose={closeMenu}
        />
      )}
    </div>
  );
}
