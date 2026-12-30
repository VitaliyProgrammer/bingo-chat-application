import { useState, type KeyboardEvent } from 'react';
import { useI18n } from '../../../lib/i18n/useI18n';
import { EMOJI_CATEGORIES, emojiLabel, searchEmojis, type EmojiOption } from './emojiCatalog';
import { readRecentReactions } from './recentReactions';

export const RECENT_CATEGORY = 'recent';

export const EMOJI_GRID_COLUMNS = 8;

export function useEmojiBrowser() {
  const { t } = useI18n();
  const [categoryId, setCategoryId] = useState(RECENT_CATEGORY);
  const [query, setQuery] = useState('');

  const category = EMOJI_CATEGORIES.find((item) => item.id === categoryId);
  const isSearching = query.trim() !== '';
  const emojis: EmojiOption[] = isSearching
    ? searchEmojis(query)
    : category
      ? category.emojis
      : readRecentReactions().map((emoji) => ({ emoji, keywords: emojiLabel(emoji) }));
  const title = isSearching
    ? t.reactions.searchResults
    : category
      ? t.reactions.categories[category.id]
      : t.reactions.recent;

  return {
    categoryId,
    query,
    isSearching,
    emojis,
    title,
    layoutKey: `${categoryId}-${query}`,
    setQuery,
    selectCategory(id: string) {
      setCategoryId(id);
      setQuery('');
    },
  };
}

export type EmojiBrowserState = ReturnType<typeof useEmojiBrowser>;

export function moveEmojiFocus(
  event: KeyboardEvent<HTMLElement>,
  container: HTMLElement | null,
  columns: number,
) {
  const buttons = [...(container?.querySelectorAll<HTMLButtonElement>('.picker-emoji') ?? [])];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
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
