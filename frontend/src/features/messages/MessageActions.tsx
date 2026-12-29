import { useCallback, useRef, useState, type RefObject } from 'react';
import type { Reaction } from './messagesApi';
import { ReactionPicker } from './reactions/ReactionPicker';

interface MessageActionsProps {
  anchorRef: RefObject<HTMLElement | null>;
  isOwn: boolean;
  isGroup: boolean;
  reactions: Reaction[];
  myEmoji: string | null;
  onReact: (emoji: string) => void;
  onPickerToggle: (isOpen: boolean) => void;
}

export function MessageActions({
  anchorRef,
  isOwn,
  isGroup,
  reactions,
  myEmoji,
  onReact,
  onPickerToggle,
}: MessageActionsProps) {
  const reactButtonRef = useRef<HTMLButtonElement>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  function setPickerOpen(isOpen: boolean) {
    setIsPickerOpen(isOpen);
    onPickerToggle(isOpen);
  }

  const closePicker = useCallback(
    (returnFocus: boolean) => {
      setIsPickerOpen(false);
      onPickerToggle(false);
      if (returnFocus) {
        reactButtonRef.current?.focus({ preventScroll: true });
      }
    },
    [onPickerToggle],
  );

  return (
    <div className="message-actions">
      <button
        ref={reactButtonRef}
        type="button"
        className="action-button"
        aria-label="Додати реакцію"
        aria-haspopup="dialog"
        aria-expanded={isPickerOpen}
        onClick={() => setPickerOpen(!isPickerOpen)}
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
      {isPickerOpen && (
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
    </div>
  );
}
