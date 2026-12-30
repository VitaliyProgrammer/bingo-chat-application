import './Appearance.css';
import { THEMES } from '../../theme/themes';

interface ThemesHintProps {
  onShowThemes: () => void;
  onDismiss: () => void;
}

export function ThemesHint({ onShowThemes, onDismiss }: ThemesHintProps) {
  return (
    <div role="status" className="themes-hint glass">
      <b className="font-display text-body leading-tight font-semibold text-ink">
        {THEMES.length} тем оформлення
      </b>
      <span>Від неону до морської лагуни. Тема завжди під рукою в меню ☰</span>
      <div className="mt-1.5 flex gap-2">
        <button type="button" className="brand-button themes-hint-go" onClick={onShowThemes}>
          Подивитися теми
        </button>
        <button type="button" className="themes-hint-later" onClick={onDismiss}>
          Пізніше
        </button>
      </div>
    </div>
  );
}
