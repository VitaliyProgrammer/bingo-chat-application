import type { LanguageCode } from '../../../lib/i18n/language';
import { newestSupportedEmojiVersion } from './emojiSupport';

export interface EmojiOption {
  emoji: string;
  label: string;
  keywords: string;
}

export interface EmojiCategory {
  id: string;
  icon: string;
  emojis: EmojiOption[];
}

export interface EmojiCatalog {
  categories: EmojiCategory[];
  labelOf: (emoji: string) => string;
  search: (query: string) => EmojiOption[];
}

interface DatasetEmoji {
  hexcode: string;
  unicode: string;
  label: string;
  group?: number;
  order?: number;
  tags?: string[];
}

export const QUICK_REACTIONS = ['👍', '❤️', '🔥', '😂', '😮', '😢', '🙏'];

export const GROUP_REACTION_LIMIT = 8;

const SEARCH_LIMIT = 120;

const CATEGORY_GROUPS = [
  { id: 'smileys', icon: '😀', group: 0 },
  { id: 'people', icon: '👋', group: 1 },
  { id: 'animals', icon: '🐻', group: 3 },
  { id: 'food', icon: '🍕', group: 4 },
  { id: 'travel', icon: '✈️', group: 5 },
  { id: 'activities', icon: '⚽', group: 6 },
  { id: 'objects', icon: '💡', group: 7 },
  { id: 'symbols', icon: '❤️', group: 8 },
  { id: 'flags', icon: '🏁', group: 9 },
];

const DATASETS: Record<LanguageCode, () => Promise<{ default: DatasetEmoji[] }>> = {
  uk: () => import('emojibase-data/uk/compact.json'),
  en: () => import('emojibase-data/en/compact.json'),
  ru: () => import('emojibase-data/ru/compact.json'),
};

export async function loadEmojiCatalog(language: LanguageCode): Promise<EmojiCatalog> {
  const [{ default: dataset }, { default: versions }] = await Promise.all([
    DATASETS[language](),
    import('emojibase-data/versions/emoji.json'),
  ]);
  const unsupported = unsupportedHexcodes(versions, newestSupportedEmojiVersion());
  const sorted = dataset
    .filter((item) => !unsupported.has(item.hexcode))
    .sort((first, second) => (first.order ?? 0) - (second.order ?? 0));

  const categories = CATEGORY_GROUPS.map(({ id, icon, group }) => ({
    id,
    icon,
    emojis: sorted.filter((item) => item.group === group).map(toOption),
  }));
  const options = categories.flatMap((category) => category.emojis);
  const labels = new Map(options.map((option) => [option.emoji, option.label]));

  return {
    categories,
    labelOf: (emoji) => labels.get(emoji) ?? emoji,
    search(query) {
      const normalized = query.trim().toLowerCase();
      if (!normalized) {
        return [];
      }
      return options
        .filter((option) => option.emoji === normalized || option.keywords.includes(normalized))
        .slice(0, SEARCH_LIMIT);
    },
  };
}

function unsupportedHexcodes(versions: Record<string, string[]>, newestVersion: number) {
  return new Set(
    Object.entries(versions)
      .filter(([version]) => Number(version) > newestVersion)
      .flatMap(([, hexcodes]) => hexcodes),
  );
}

function toOption({ unicode, label, tags = [] }: DatasetEmoji): EmojiOption {
  return {
    emoji: unicode,
    label,
    keywords: [label, ...tags].join(' ').toLowerCase(),
  };
}
