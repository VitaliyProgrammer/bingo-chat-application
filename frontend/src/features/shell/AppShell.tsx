import './AppShell.css';
import type { CurrentUser } from '../auth/authApi';
import { AppMenu } from './AppMenu';
import { ChatListPane } from './ChatListPane';
import { EmptyChatState } from './EmptyChatState';
import { useAppMenu } from './useAppMenu';

interface AppShellProps {
  user: CurrentUser;
  onLogOut: () => Promise<void>;
}

export function AppShell({ user, onLogOut }: AppShellProps) {
  const menu = useAppMenu();

  return (
    <div className="app-window">
      <div className="app-body">
        <AppMenu
          isOpen={menu.isOpen}
          user={user}
          currentItemRef={menu.currentItemRef}
          onClose={menu.close}
          onLogOut={onLogOut}
        />
        <ChatListPane
          isMenuOpen={menu.isOpen}
          menuToggleRef={menu.toggleRef}
          onOpenMenu={menu.open}
        />
        <main className="app-main">
          <EmptyChatState />
        </main>
        <div
          aria-hidden="true"
          data-open={menu.isOpen}
          className="app-scrim"
          onClick={() => menu.close(false)}
        />
      </div>
    </div>
  );
}
