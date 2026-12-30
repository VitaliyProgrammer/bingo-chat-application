import './Appearance.css';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { THEME_GROUPS, THEMES } from '../../theme/themes';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from './ThemeSwatch';
import { useI18n } from '../../lib/i18n/useI18n';

export function ThemeDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { theme: currentTheme, selectTheme } = useTheme();

  return (
    <ModalDialog
      title={t.appearance.title}
      subtitle={t.appearance.subtitle(THEMES.length)}
      onClose={onClose}
    >
      {THEME_GROUPS.map((group) => (
        <section key={group} aria-labelledby={`theme-group-${group}`}>
          <h3 id={`theme-group-${group}`} className="modal-section-title">
            {t.appearance.groups[group]}
          </h3>
          <div className="theme-grid">
            {THEMES.filter((theme) => theme.group === group).map((theme) => {
              const isCurrent = theme.id === currentTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={isCurrent}
                  data-autofocus={isCurrent || undefined}
                  className="theme-card"
                  onClick={() => selectTheme(theme.id)}
                >
                  <ThemeSwatch theme={theme} size="large" />
                  <span className="grid min-w-0 gap-0.5">
                    <b className="text-body font-semibold">{t.appearance.themes[theme.id].name}</b>
                    <small className="text-description leading-snug text-muted">
                      {t.appearance.themes[theme.id].description}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </ModalDialog>
  );
}
