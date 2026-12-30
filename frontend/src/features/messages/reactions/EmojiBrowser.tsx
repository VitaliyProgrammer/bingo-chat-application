import type { ReactNode } from 'react';
import { useI18n } from '../../../lib/i18n/useI18n';
import type { EmojiOption } from './emojiCatalog';
import { RECENT_CATEGORY, type EmojiBrowserState } from './useEmojiBrowser';

interface EmojiBrowserProps {
  browser: EmojiBrowserState;
  notice?: ReactNode;
  renderEmoji: (option: EmojiOption) => ReactNode;
}

export function EmojiBrowser({ browser, notice, renderEmoji }: EmojiBrowserProps) {
  const { t } = useI18n();

  function categoryName(id: string) {
    return id === RECENT_CATEGORY ? t.reactions.recent : (t.reactions.categories[id] ?? id);
  }

  return (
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
        <span className="sr-only">{t.reactions.search}</span>
        <input
          value={browser.query}
          placeholder={t.reactions.searchPlaceholder}
          autoComplete="off"
          onChange={(event) => browser.setQuery(event.target.value)}
        />
      </label>
      <div role="tablist" className="picker-tabs">
        {[{ id: RECENT_CATEGORY, icon: '🕒' }, ...browser.categories].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            className="picker-tab"
            aria-selected={!browser.isSearching && tab.id === browser.categoryId}
            aria-label={categoryName(tab.id)}
            title={categoryName(tab.id)}
            onClick={() => browser.selectCategory(tab.id)}
          >
            {tab.icon}
          </button>
        ))}
      </div>
      <p className="picker-title">{browser.title}</p>
      {notice}
      <div className="picker-grid">
        {browser.emojis.length > 0 ? (
          browser.emojis.map(renderEmoji)
        ) : (
          <p className="picker-empty">
            {browser.isLoading ? t.reactions.loading : t.reactions.nothingFound}
          </p>
        )}
      </div>
    </>
  );
}
