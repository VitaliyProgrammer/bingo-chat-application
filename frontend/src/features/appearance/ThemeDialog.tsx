import './Appearance.css';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { THEME_GROUPS, THEMES } from '../../theme/themes';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from './ThemeSwatch';

export function ThemeDialog({ onClose }: { onClose: () => void }) {
  const { theme: currentTheme, selectTheme } = useTheme();

  return (
    <ModalDialog
      title="Оформлення"
      subtitle={`${THEMES.length} тем · зміни видно одразу`}
      onClose={onClose}
    >
      {THEME_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`theme-group-${group.id}`}>
          <h3 id={`theme-group-${group.id}`} className="modal-section-title">
            {group.label}
          </h3>
          <div className="theme-grid">
            {THEMES.filter((theme) => theme.group === group.id).map((theme) => {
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
                    <b className="text-body font-semibold">{theme.name}</b>
                    <small className="text-small leading-snug text-muted">
                      {theme.description}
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
