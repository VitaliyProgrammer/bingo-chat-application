import type { ReactNode, Ref } from 'react';
import { LANGUAGES } from '../../lib/i18n/language';
import { fullName, initials } from '../../lib/names';
import type { CurrentUser } from '../auth/authApi';
import { useI18n } from '../../lib/i18n/useI18n';

export const APP_MENU_ID = 'app-menu';

interface AppMenuProps {
  isOpen: boolean;
  user: CurrentUser;
  currentItemRef: Ref<HTMLButtonElement>;
  onClose: (returnFocus: boolean) => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  hasFeedbackReply: boolean;
  onOpenFeedback: () => void;
  onOpenAdmin: () => void;
  onLogOut: () => Promise<void>;
}

export function AppMenu({
  isOpen,
  user,
  currentItemRef,
  onClose,
  onOpenThemes,
  onOpenSettings,
  hasFeedbackReply,
  onOpenFeedback,
  onOpenAdmin,
  onLogOut,
}: AppMenuProps) {
  const { t, language } = useI18n();
  const currentLanguage = LANGUAGES.find((option) => option.code === language) ?? LANGUAGES[0];

  return (
    <nav
      id={APP_MENU_ID}
      aria-label={t.menu.label}
      className="app-menu"
      data-open={isOpen}
      inert={!isOpen}
    >
      <MenuItem
        label={t.menu.collapse}
        accessibleLabel={t.menu.collapseLabel}
        icon={<path d="M15 6l-6 6 6 6" />}
        onSelect={() => onClose(true)}
      />
      <MenuItem
        ref={currentItemRef}
        label={t.menu.chats}
        isCurrent
        icon={<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />}
        onSelect={() => onClose(true)}
      />
      <MenuItem
        label={t.menu.feedback}
        accessibleLabel={hasFeedbackReply ? t.menu.feedbackUnread : undefined}
        hasDot={hasFeedbackReply}
        icon={
          <>
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M12 7v4M12 14h.01" />
          </>
        }
        onSelect={onOpenFeedback}
      />
      {user.admin && (
        <MenuItem
          label={t.menu.admin}
          icon={<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />}
          onSelect={onOpenAdmin}
        />
      )}
      <MenuItem
        label={t.menu.appearance}
        accessibleLabel={t.menu.appearanceLabel}
        icon={
          <>
            <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z" />
            <circle cx="7.5" cy="11" r="1" fill="currentColor" />
            <circle cx="10.5" cy="7.5" r="1" fill="currentColor" />
            <circle cx="15" cy="8" r="1" fill="currentColor" />
          </>
        }
        onSelect={onOpenThemes}
      />
      <MenuItem
        label={currentLanguage.name}
        accessibleLabel={t.menu.languageLabel(currentLanguage.name)}
        code={currentLanguage.label}
        onSelect={onOpenSettings}
      />
      <MenuItem
        label={t.menu.settings}
        icon={
          <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </>
        }
        onSelect={onOpenSettings}
      />
      <div className="flex-1" />
      <hr className="menu-divider" />
      <MenuItem
        label={t.menu.logOut}
        icon={
          <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5M21 12H9" />
          </>
        }
        onSelect={() => void onLogOut()}
      />
      <ProfileSummary user={user} onSelect={onOpenSettings} />
    </nav>
  );
}

interface MenuItemProps {
  label: string;
  accessibleLabel?: string;
  icon?: ReactNode;
  code?: string;
  isCurrent?: boolean;
  hasDot?: boolean;
  onSelect: () => void;
  ref?: Ref<HTMLButtonElement>;
}

function MenuItem({
  label,
  accessibleLabel,
  icon,
  code,
  isCurrent = false,
  hasDot = false,
  onSelect,
  ref,
}: MenuItemProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={accessibleLabel}
      aria-current={isCurrent ? 'page' : undefined}
      className="menu-item"
      onClick={onSelect}
    >
      {code ? (
        <span
          aria-hidden="true"
          className="w-5.5 shrink-0 text-center font-display text-caption font-bold"
        >
          {code}
        </span>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          {icon}
        </svg>
      )}
      <span className="truncate text-label font-semibold">{label}</span>
      {hasDot && <span aria-hidden="true" className="menu-item-dot" />}
    </button>
  );
}

function ProfileSummary({ user, onSelect }: { user: CurrentUser; onSelect: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t.menu.profileLabel(fullName(user))}
      className="profile-summary"
      onClick={onSelect}
    >
      <span className="profile-avatar">
        <span className="grid size-full place-items-center rounded-full bg-base text-small font-bold text-ink">
          {initials(user)}
        </span>
        <span className="online-dot right-px bottom-px" />
      </span>
      <span className="grid min-w-0 text-label leading-tight font-semibold">
        <span className="truncate">{fullName(user)}</span>
        <span className="text-online">{t.common.online}</span>
      </span>
    </button>
  );
}
