import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import type { Reaction } from '../messagesApi';
import { EmojiBrowser } from './EmojiBrowser';
import {
  EMOJI_GRID_COLUMNS,
  moveEmojiFocus,
  useEmojiBrowser,
  useEmojiCatalog,
} from './useEmojiBrowser';
import { GROUP_REACTION_LIMIT, QUICK_REACTIONS, type EmojiOption } from './emojiCatalog';
import { isReactionBlocked } from './reactionRules';
import { useDismiss } from '../useDismiss';
import { usePopoverPosition } from '../usePopoverPosition';
import { useI18n } from '../../../lib/i18n/useI18n';

interface ReactionPickerProps {
  anchorRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  alignEnd: boolean;
  reactions: Reaction[];
  myEmoji: string | null;
  isGroup: boolean;
  onPick: (emoji: string) => void;
  onClose: (returnFocus: boolean) => void;
}

export function ReactionPicker({
  anchorRef,
  triggerRef,
  alignEnd,
  reactions,
  myEmoji,
  isGroup,
  onPick,
  onClose,
}: ReactionPickerProps) {
  const { t } = useI18n();
  const pickerRef = useRef<HTMLDivElement>(null);
  const dismiss = useCallback(() => onClose(false), [onClose]);
  const [isExpanded, setIsExpanded] = useState(false);
  const browser = useEmojiBrowser();
  const catalog = useEmojiCatalog();
  const position = usePopoverPosition(
    anchorRef,
    pickerRef,
    alignEnd,
    `${isExpanded}-${browser.layoutKey}`,
  );

  useEffect(() => {
    pickerRef.current
      ?.querySelector<HTMLButtonElement>('.picker-emoji:not([aria-disabled])')
      ?.focus({
        preventScroll: true,
      });
  }, [isExpanded]);

  useDismiss(pickerRef, triggerRef, dismiss);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose(true);
      return;
    }
    const quickColumns = pickerRef.current?.querySelectorAll('.picker-emoji').length ?? 1;
    moveEmojiFocus(event, pickerRef.current, isExpanded ? EMOJI_GRID_COLUMNS : quickColumns);
  }

  function renderEmoji({ emoji, label }: EmojiOption) {
    const isBlocked = isReactionBlocked(reactions, emoji, isGroup);
    return (
      <button
        key={emoji}
        type="button"
        className="picker-emoji"
        data-picked={emoji === myEmoji}
        aria-label={label}
        aria-disabled={isBlocked || undefined}
        title={isBlocked ? t.reactions.limitHint : undefined}
        onClick={() => {
          if (!isBlocked) {
            onPick(emoji);
          }
        }}
      >
        {emoji}
      </button>
    );
  }

  const isAtGroupLimit = isGroup && reactions.length >= GROUP_REACTION_LIMIT;

  return createPortal(
    <div
      ref={pickerRef}
      role="dialog"
      aria-label={t.reactions.pickerLabel}
      className="reaction-picker"
      data-mode={isExpanded ? 'full' : 'quick'}
      data-side={position?.side ?? 'top'}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
      onKeyDown={handleKeyDown}
    >
      {isExpanded ? (
        <EmojiBrowser
          browser={browser}
          notice={isAtGroupLimit && <p className="picker-note">{t.reactions.limitReached}</p>}
          renderEmoji={renderEmoji}
        />
      ) : (
        <>
          {QUICK_REACTIONS.map((emoji) => {
            const label = catalog?.labelOf(emoji) ?? emoji;
            return renderEmoji({ emoji, label, keywords: label });
          })}
          <button
            type="button"
            className="picker-expand"
            aria-label={t.reactions.all}
            onClick={() => setIsExpanded(true)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
