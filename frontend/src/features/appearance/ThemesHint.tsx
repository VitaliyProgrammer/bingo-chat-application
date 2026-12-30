import './Appearance.css';
import { THEMES } from '../../theme/themes';
import { useI18n } from '../../lib/i18n/useI18n';

interface ThemesHintProps {
  onShowThemes: () => void;
  onDismiss: () => void;
}

export function ThemesHint({ onShowThemes, onDismiss }: ThemesHintProps) {
  const { t } = useI18n();
  return (
    <div role="status" className="themes-hint glass">
      <b className="font-display text-body leading-tight font-semibold text-ink">
        {t.appearance.hintTitle(THEMES.length)}
      </b>
      <span>{t.appearance.hintText}</span>
      <div className="mt-1.5 flex gap-2">
        <button type="button" className="brand-button themes-hint-go" onClick={onShowThemes}>
          {t.appearance.hintShow}
        </button>
        <button type="button" className="themes-hint-later" onClick={onDismiss}>
          {t.appearance.hintLater}
        </button>
      </div>
    </div>
  );
}
