import { useCallback, useEffect, useRef, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { EmojiBrowser } from './reactions/EmojiBrowser';
import { EMOJI_GRID_COLUMNS, moveEmojiFocus, useEmojiBrowser } from './reactions/useEmojiBrowser';
import { useDismiss } from './useDismiss';
import { usePopoverPosition } from './usePopoverPosition';
import { useI18n } from '../../lib/i18n/useI18n';

interface ComposerEmojiPickerProps {
  anchorRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  onPick: (emoji: string) => void;
  onClose: (returnFocus: boolean) => void;
}

export function ComposerEmojiPicker({
  anchorRef,
  triggerRef,
  onPick,
  onClose,
}: ComposerEmojiPickerProps) {
  const { t } = useI18n();
  const pickerRef = useRef<HTMLDivElement>(null);
  const browser = useEmojiBrowser();
  const position = usePopoverPosition(anchorRef, pickerRef, true, browser.layoutKey);
  const dismiss = useCallback(() => onClose(false), [onClose]);

  useDismiss(pickerRef, triggerRef, dismiss);

  useEffect(() => {
    pickerRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose(true);
      return;
    }
    moveEmojiFocus(event, pickerRef.current, EMOJI_GRID_COLUMNS);
  }

  return createPortal(
    <div
      ref={pickerRef}
      role="dialog"
      aria-label={t.messages.emojiPicker}
      className="reaction-picker"
      data-mode="full"
      data-side={position?.side ?? 'top'}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
      onKeyDown={handleKeyDown}
    >
      <EmojiBrowser
        browser={browser}
        renderEmoji={({ emoji, keywords }) => (
          <button
            key={emoji}
            type="button"
            className="picker-emoji"
            aria-label={keywords}
            onClick={() => onPick(emoji)}
          >
            {emoji}
          </button>
        )}
      />
    </div>,
    document.body,
  );
}
