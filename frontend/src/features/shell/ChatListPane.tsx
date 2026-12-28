import type { Ref } from 'react';
import brandInlineUrl from '../../assets/logo/brand-inline.webp';
import { APP_MENU_ID } from './AppMenu';

interface ChatListPaneProps {
  isMenuOpen: boolean;
  menuToggleRef: Ref<HTMLButtonElement>;
  onOpenMenu: () => void;
}

export function ChatListPane({ isMenuOpen, menuToggleRef, onOpenMenu }: ChatListPaneProps) {
  return (
    <aside aria-label="Список чатів" className="chat-list-pane">
      <div className="flex items-start gap-2.5 px-4.5 pt-4 pb-3.5">
        <button
          ref={menuToggleRef}
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls={APP_MENU_ID}
          aria-label={isMenuOpen ? 'Закрити меню' : 'Відкрити меню'}
          className="glass-chip grid size-10 shrink-0 place-items-center rounded-button text-ink aria-expanded:text-accent-text"
          onClick={onOpenMenu}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <img
          src={brandInlineUrl}
          alt="BingoChat"
          width={649}
          height={130}
          className="h-auto max-h-[43px] w-auto max-w-full min-w-0 drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)]"
        />
        <h1 className="sr-only">Чати</h1>
      </div>
    </aside>
  );
}
