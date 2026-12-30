import { useRef, type KeyboardEvent } from 'react';
import { AUTH_MODES, authPanelId, authTabId, type AuthMode } from './authModes';
import { useI18n } from '../../lib/i18n/useI18n';

interface AuthTabsProps {
  activeMode: AuthMode;
  onChange: (mode: AuthMode) => void;
}

export function AuthTabs({ activeMode, onChange }: AuthTabsProps) {
  const { t } = useI18n();
  const tabButtons = useRef(new Map<AuthMode, HTMLButtonElement>());

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }
    event.preventDefault();
    const nextMode: AuthMode = activeMode === 'register' ? 'login' : 'register';
    onChange(nextMode);
    tabButtons.current.get(nextMode)?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={t.auth.tabsLabel}
      className="glass-chip relative isolate grid grid-cols-2 gap-1 rounded-2xl p-1"
      onKeyDown={handleKeyDown}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 -z-1 w-[calc(50%-6px)] rounded-xl bg-glass-active shadow-[inset_0_1px_0_var(--border-highlight),0_6px_16px_-10px_var(--glow-soft)] transition-transform duration-500 ease-smooth motion-reduce:transition-none ${
          activeMode === 'login' ? 'translate-x-[calc(100%+4px)]' : ''
        }`}
      />
      {AUTH_MODES.map((mode) => {
        const isActive = mode === activeMode;
        return (
          <button
            key={mode}
            ref={(button) => {
              if (button) {
                tabButtons.current.set(mode, button);
              }
            }}
            type="button"
            role="tab"
            id={authTabId(mode)}
            aria-selected={isActive}
            aria-controls={authPanelId(mode)}
            tabIndex={isActive ? 0 : -1}
            className="rounded-xl border-0 bg-transparent p-2.75 text-subtitle font-bold text-muted transition-[color,background-color] duration-300 hover:bg-glass-chip hover:text-ink focus-visible:outline-accent-text aria-selected:text-ink aria-selected:hover:bg-transparent motion-reduce:transition-none"
            onClick={() => {
              onChange(mode);
            }}
          >
            {mode === 'register' ? t.auth.registerTab : t.auth.loginTab}
          </button>
        );
      })}
    </div>
  );
}
