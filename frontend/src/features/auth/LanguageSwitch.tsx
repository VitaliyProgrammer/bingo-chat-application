import { LANGUAGES } from '../../lib/i18n/language';
import { useI18n } from '../../lib/i18n/useI18n';

export function LanguageSwitch() {
  const { t, language, selectLanguage } = useI18n();

  return (
    <div role="group" aria-label={t.settings.language} className="flex justify-center gap-1.5">
      {LANGUAGES.map((option) => (
        <button
          key={option.code}
          type="button"
          aria-pressed={option.code === language}
          aria-label={option.name}
          className="rounded-[10px] border border-transparent px-2.5 py-1.5 font-display text-caption leading-none font-bold text-muted aria-pressed:border-border aria-pressed:bg-glass-active aria-pressed:text-ink"
          onClick={() => selectLanguage(option.code)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
