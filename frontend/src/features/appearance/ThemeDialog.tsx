import './Appearance.css';
import { useEffect, useRef, type MouseEvent } from 'react';
import { THEME_GROUPS, THEMES } from '../../theme/themes';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from './ThemeSwatch';

interface ThemeDialogProps {
  onClose: () => void;
}

export function ThemeDialog({ onClose }: ThemeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { theme: currentTheme, selectTheme } = useTheme();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) {
      return;
    }
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }, []);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      closeDialog();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="theme-dialog-title"
      className="theme-dialog glass"
      onClose={onClose}
      onClick={closeOnBackdropClick}
    >
      <header className="theme-dialog-head">
        <div>
          <h2 id="theme-dialog-title" className="m-0 font-display text-heading font-semibold">
            Оформлення
          </h2>
          <p className="m-0 mt-1 text-label text-muted">{THEMES.length} тем · зміни видно одразу</p>
        </div>
        <button
          type="button"
          aria-label="Закрити"
          className="glass-chip grid size-10 shrink-0 place-items-center rounded-button text-ink"
          onClick={closeDialog}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      <div className="theme-dialog-body">
        {THEME_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`theme-group-${group.id}`}>
            <h3 id={`theme-group-${group.id}`} className="theme-group-title">
              {group.label}
            </h3>
            <div className="theme-grid">
              {THEMES.filter((theme) => theme.group === group.id).map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={theme.id === currentTheme.id}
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
              ))}
            </div>
          </section>
        ))}
      </div>
    </dialog>
  );
}
