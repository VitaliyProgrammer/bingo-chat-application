import { useQuery } from '@tanstack/react-query';
import { useState, type KeyboardEvent } from 'react';
import { useI18n } from '../../../lib/i18n/useI18n';
import { loadEmojiCatalog, type EmojiOption } from './emojiCatalog';
import { readRecentReactions } from './recentReactions';

export const RECENT_CATEGORY = 'recent';

export const EMOJI_GRID_COLUMNS = 8;

export function useEmojiCatalog() {
  const { language } = useI18n();
  return useQuery({
    queryKey: ['emoji-catalog', language],
    queryFn: () => loadEmojiCatalog(language),
    staleTime: Infinity,
    gcTime: Infinity,
  }).data;
}

export function useEmojiBrowser() {
  const { t } = useI18n();
  const catalog = useEmojiCatalog();
  const [categoryId, setCategoryId] = useState(RECENT_CATEGORY);
  const [query, setQuery] = useState('');

  const categories = catalog?.categories ?? [];
  const category = categories.find((item) => item.id === categoryId);
  const isSearching = query.trim() !== '';
  const emojis: EmojiOption[] = isSearching
    ? (catalog?.search(query) ?? [])
    : category
      ? category.emojis
      : readRecentReactions().map((emoji) => {
          const label = catalog?.labelOf(emoji) ?? emoji;
          return { emoji, label, keywords: label };
        });
  const title = isSearching
    ? t.reactions.searchResults
    : category
      ? t.reactions.categories[category.id]
      : t.reactions.recent;

  return {
    categories,
    isLoading: !catalog,
    categoryId,
    query,
    isSearching,
    emojis,
    title,
    layoutKey: `${categoryId}-${query}-${categories.length}`,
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
