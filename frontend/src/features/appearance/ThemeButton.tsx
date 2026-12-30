import './Appearance.css';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from './ThemeSwatch';
import { useI18n } from '../../lib/i18n/useI18n';

export function ThemeButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  const { theme } = useTheme();

  return (
    <button
      type="button"
      aria-label={t.appearance.changeTheme}
      className="theme-button glass-chip"
      onClick={onClick}
    >
      <ThemeSwatch theme={theme} size="small" />
      <span>
        {t.appearance.themeChip} <b>{t.appearance.themes[theme.id].name}</b>
      </span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}
