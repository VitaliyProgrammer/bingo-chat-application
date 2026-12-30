import type { ReactNode, Ref } from 'react';
import { fullName, initials } from '../../lib/names';
import type { CurrentUser } from '../auth/authApi';

export const APP_MENU_ID = 'app-menu';

interface AppMenuProps {
  isOpen: boolean;
  user: CurrentUser;
  currentItemRef: Ref<HTMLButtonElement>;
  onClose: (returnFocus: boolean) => void;
  onOpenThemes: () => void;
  onLogOut: () => Promise<void>;
}

export function AppMenu({
  isOpen,
  user,
  currentItemRef,
  onClose,
  onOpenThemes,
  onLogOut,
}: AppMenuProps) {
  return (
    <nav id={APP_MENU_ID} aria-label="Меню" className="app-menu" data-open={isOpen} inert={!isOpen}>
      <MenuItem
        label="Згорнути"
        accessibleLabel="Згорнути меню"
        icon={<path d="M15 6l-6 6 6 6" />}
        onSelect={() => onClose(true)}
      />
      <MenuItem
        ref={currentItemRef}
        label="Чати"
        isCurrent
        icon={<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />}
        onSelect={() => onClose(true)}
      />
      <div className="flex-1" />
      <MenuItem
        label="Оформлення"
        accessibleLabel="Оформлення: вибрати тему"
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
        label="Вийти"
        icon={
          <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="M16 17l5-5-5-5M21 12H9" />
          </>
        }
        onSelect={() => void onLogOut()}
      />
      <ProfileSummary user={user} />
    </nav>
  );
}

interface MenuItemProps {
  label: string;
  accessibleLabel?: string;
  icon: ReactNode;
  isCurrent?: boolean;
  onSelect: () => void;
  ref?: Ref<HTMLButtonElement>;
}

function MenuItem({
  label,
  accessibleLabel,
  icon,
  isCurrent = false,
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
      <span className="truncate text-label font-semibold">{label}</span>
    </button>
  );
}

function ProfileSummary({ user }: { user: CurrentUser }) {
  return (
    <div className="mt-1 flex items-center gap-3 py-1.5 pr-2.5 pl-1.5">
      <span className="profile-avatar">
        <span className="grid size-full place-items-center rounded-full bg-base text-small font-bold text-ink">
          {initials(user)}
        </span>
        <span className="online-dot right-px bottom-px" />
      </span>
      <span className="grid min-w-0 text-label leading-tight font-semibold">
        <span className="truncate">{fullName(user)}</span>
        <span className="text-online">онлайн</span>
      </span>
    </div>
  );
}
