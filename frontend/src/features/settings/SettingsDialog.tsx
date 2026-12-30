import './Settings.css';
import { useState } from 'react';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { Switch } from '../../components/ui/Switch';
import { LANGUAGES, saveLanguage, type LanguageCode } from '../../lib/i18n/language';
import { fullName, initials } from '../../lib/names';
import { isSoundEnabled, setSoundEnabled } from '../../lib/sounds/soundSettings';
import { useTheme } from '../../theme/useTheme';
import { ThemeSwatch } from '../appearance/ThemeSwatch';
import type { CurrentUser } from '../auth/authApi';
import { updateServerLanguage } from './settingsApi';

interface SettingsDialogProps {
  user: CurrentUser;
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  onClose: () => void;
  onOpenThemes: () => void;
}

export function SettingsDialog({
  user,
  language,
  onLanguageChange,
  onClose,
  onOpenThemes,
}: SettingsDialogProps) {
  return (
    <ModalDialog
      title="Налаштування"
      subtitle="Профіль, звуки, мова й тема"
      className="settings-dialog"
      onClose={onClose}
    >
      <ProfileSection user={user} />
      <SoundSection />
      <LanguageSection language={language} onChange={onLanguageChange} />
      <AppearanceSection onOpenThemes={onOpenThemes} />
    </ModalDialog>
  );
}

function ProfileSection({ user }: { user: CurrentUser }) {
  return (
    <section aria-labelledby="settings-profile">
      <h3 id="settings-profile" className="modal-section-title">
        Профіль
      </h3>
      <div className="settings-card">
        <span className="profile-avatar">
          <span className="grid size-full place-items-center rounded-full bg-base text-small font-bold text-ink">
            {initials(user)}
          </span>
        </span>
        <span className="grid min-w-0 gap-0.5">
          <b className="truncate text-body font-semibold">{fullName(user)}</b>
          {user.nickName && (
            <span className="truncate text-small text-muted">@{user.nickName}</span>
          )}
          <span className="truncate text-small text-muted">
            {user.demo ? 'Демо-акаунт · видалиться через 24 години' : user.email}
          </span>
        </span>
      </div>
    </section>
  );
}

function SoundSection() {
  const [isEnabled, setIsEnabled] = useState(isSoundEnabled);

  function changeSound(enabled: boolean) {
    setSoundEnabled(enabled);
    setIsEnabled(enabled);
  }

  return (
    <section aria-labelledby="settings-sounds">
      <h3 id="settings-sounds" className="modal-section-title">
        Звуки
      </h3>
      <div className="settings-card">
        <span className="grid min-w-0 flex-1">
          <b id="settings-sound-label" className="text-body font-semibold">
            Звуки повідомлень
          </b>
          <small id="settings-sound-state" className="text-hint text-muted">
            {isEnabled ? 'Надсилання і нові повідомлення' : 'BingoChat працює беззвучно'}
          </small>
        </span>
        <Switch
          checked={isEnabled}
          labelledBy="settings-sound-label"
          describedBy="settings-sound-state"
          onChange={changeSound}
        />
      </div>
    </section>
  );
}

interface LanguageSectionProps {
  language: LanguageCode;
  onChange: (language: LanguageCode) => void;
}

function LanguageSection({ language, onChange }: LanguageSectionProps) {
  function changeLanguage(nextLanguage: LanguageCode) {
    onChange(nextLanguage);
    saveLanguage(nextLanguage);
    void updateServerLanguage(nextLanguage).catch(() => undefined);
  }

  return (
    <section aria-labelledby="settings-language">
      <h3 id="settings-language" className="modal-section-title">
        Мова інтерфейсу
      </h3>
      <div role="group" aria-labelledby="settings-language" className="settings-languages">
        {LANGUAGES.map((option) => (
          <button
            key={option.code}
            type="button"
            aria-pressed={option.code === language}
            data-autofocus={option.code === language || undefined}
            className="settings-language"
            onClick={() => changeLanguage(option.code)}
          >
            <span className="font-display text-small font-bold">{option.label}</span>
            <span className="text-label font-semibold">{option.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function AppearanceSection({ onOpenThemes }: { onOpenThemes: () => void }) {
  const { theme } = useTheme();

  return (
    <section aria-labelledby="settings-appearance">
      <h3 id="settings-appearance" className="modal-section-title">
        Оформлення
      </h3>
      <div className="settings-card">
        <ThemeSwatch theme={theme} size="large" />
        <span className="grid min-w-0 flex-1 gap-0.5">
          <b className="text-body font-semibold">{theme.name}</b>
          <small className="text-small text-muted">{theme.description}</small>
        </span>
        <button type="button" className="settings-action" onClick={onOpenThemes}>
          Змінити тему
        </button>
      </div>
    </section>
  );
}
