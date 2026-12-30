import './Appearance.css';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from './ThemeSwatch';

export function ThemeButton({ onClick }: { onClick: () => void }) {
  const { theme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Змінити тему оформлення"
      className="theme-button glass-chip"
      onClick={onClick}
    >
      <ThemeSwatch theme={theme} size="small" />
      <span>
        Тема: <b>{theme.name}</b>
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
