import './Appearance.css';
import { themeSwatchFill, type Theme } from '../../theme/themes';

interface ThemeSwatchProps {
  theme: Theme;
  size: 'small' | 'large';
}

export function ThemeSwatch({ theme, size }: ThemeSwatchProps) {
  return (
    <span
      aria-hidden="true"
      className="theme-swatch"
      data-size={size}
      style={{ background: themeSwatchFill(theme) }}
    />
  );
}
