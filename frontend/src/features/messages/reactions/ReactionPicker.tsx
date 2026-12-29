import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Reaction } from '../messagesApi';
import {
  EMOJI_CATEGORIES,
  GROUP_REACTION_LIMIT,
  emojiLabel,
  QUICK_REACTIONS,
  searchEmojis,
  type EmojiOption,
} from './emojiCatalog';
import { isReactionBlocked } from './reactionRules';
import { readRecentReactions } from './recentReactions';
import { usePopoverPosition } from './usePopoverPosition';

const RECENT_CATEGORY = 'recent';
const FULL_GRID_COLUMNS = 8;
const LIMIT_HINT = 'У групі максимум 8 різних реакцій на повідомлення';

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
  const pickerRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [categoryId, setCategoryId] = useState(RECENT_CATEGORY);
  const [query, setQuery] = useState('');
  const position = usePopoverPosition(
    anchorRef,
    pickerRef,
    alignEnd,
    `${isExpanded}-${categoryId}-${query}`,
  );

  useEffect(() => {
    pickerRef.current
      ?.querySelector<HTMLButtonElement>('.picker-emoji:not([aria-disabled])')
      ?.focus({
        preventScroll: true,
      });
  }, [isExpanded]);

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (!pickerRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        onClose(false);
      }
    }
    function closeOnOutsideScroll(event: Event) {
      if (!pickerRef.current?.contains(event.target as Node)) {
        onClose(false);
      }
    }
    function closeOnResize() {
      onClose(false);
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('scroll', closeOnOutsideScroll, true);
    window.addEventListener('resize', closeOnResize);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('scroll', closeOnOutsideScroll, true);
      window.removeEventListener('resize', closeOnResize);
    };
  }, [onClose, triggerRef]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose(true);
      return;
    }
    const buttons = [
      ...(pickerRef.current?.querySelectorAll<HTMLButtonElement>('.picker-emoji') ?? []),
    ];
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    const columns = isExpanded ? FULL_GRID_COLUMNS : buttons.length;
    const steps: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    const step = steps[event.key];
    if (step === undefined || index < 0) {
      return;
    }
    event.preventDefault();
    buttons[Math.max(0, Math.min(buttons.length - 1, index + step))]?.focus();
  }

  function renderEmoji({ emoji, keywords }: EmojiOption) {
    const isBlocked = isReactionBlocked(reactions, emoji, isGroup);
    return (
      <button
        key={emoji}
        type="button"
        className="picker-emoji"
        data-picked={emoji === myEmoji}
        aria-label={keywords}
        aria-disabled={isBlocked || undefined}
        title={isBlocked ? LIMIT_HINT : undefined}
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

  const category = EMOJI_CATEGORIES.find((item) => item.id === categoryId);
  const isSearching = query.trim() !== '';
  const visibleEmojis = isSearching
    ? searchEmojis(query)
    : category
      ? category.emojis
      : readRecentReactions().map((emoji) => ({ emoji, keywords: emojiLabel(emoji) }));
  const title = isSearching ? 'Результати пошуку' : (category?.name ?? 'Нещодавні');
  const isAtGroupLimit = isGroup && reactions.length >= GROUP_REACTION_LIMIT;

  return createPortal(
    <div
      ref={pickerRef}
      role="dialog"
      aria-label="Вибір реакції"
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
        <>
          <label className="picker-search">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <span className="sr-only">Пошук емодзі</span>
            <input
              value={query}
              placeholder="Пошук: серце, вогонь, дякую…"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div role="tablist" className="picker-tabs">
            {[{ id: RECENT_CATEGORY, name: 'Нещодавні', icon: '🕒' }, ...EMOJI_CATEGORIES].map(
              (tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  className="picker-tab"
                  aria-selected={!isSearching && tab.id === categoryId}
                  aria-label={tab.name}
                  title={tab.name}
                  onClick={() => {
                    setCategoryId(tab.id);
                    setQuery('');
                  }}
                >
                  {tab.icon}
                </button>
              ),
            )}
          </div>
          <p className="picker-title">{title}</p>
          {isAtGroupLimit && (
            <p className="picker-note">
              У групі вже 8 різних реакцій: можна обрати одну з наявних.
            </p>
          )}
          <div className="picker-grid">
            {visibleEmojis.length > 0 ? (
              visibleEmojis.map(renderEmoji)
            ) : (
              <p className="picker-empty">Нічого не знайдено</p>
            )}
          </div>
        </>
      ) : (
        <>
          {QUICK_REACTIONS.map((emoji) => renderEmoji({ emoji, keywords: emojiLabel(emoji) }))}
          <button
            type="button"
            className="picker-expand"
            aria-label="Усі реакції"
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
