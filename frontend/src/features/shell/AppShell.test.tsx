import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { I18nProvider } from '../../lib/i18n/I18nProvider';
import { ThemeProvider } from '../../theme/ThemeProvider';
import type { CurrentUser } from '../auth/authApi';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import { fetchChatList } from '../chats/chatsApi';
import { GROUP_CHAT, OLENA_CHAT } from '../chats/testChats';
import { fetchMessagePage, markChatOpened } from '../messages/messagesApi';
import { messagePage } from '../messages/testMessages';
import { updateServerLanguage } from '../settings/settingsApi';
import { AppShell } from './AppShell';

vi.mock('../chats/chatsApi', () => ({ fetchChatList: vi.fn() }));
vi.mock('../settings/settingsApi', () => ({
  updateServerLanguage: vi.fn(() => Promise.resolve()),
}));
vi.mock('../messages/messagesApi', () => ({
  fetchMessagePage: vi.fn(),
  markChatOpened: vi.fn(),
  sendMessage: vi.fn(),
  MESSAGE_MAX_LENGTH: 2000,
}));

beforeEach(() => {
  vi.mocked(fetchChatList).mockResolvedValue([GROUP_CHAT, OLENA_CHAT]);
  vi.mocked(fetchMessagePage).mockResolvedValue(messagePage([]));
  vi.mocked(markChatOpened).mockResolvedValue(undefined);
});

const VITALIY: CurrentUser = {
  id: 1,
  firstName: 'Віталій',
  lastName: 'Петренко',
  nickName: 'vitaliy.dev',
  email: 'vitaliy@example.com',
  avatarUrl: null,
  demo: false,
  admin: false,
  unreadFeedbackReplies: 1,
  preferredLanguage: 'UK',
};

function testAuth(onLogOut: () => Promise<void>): AuthContextValue {
  return {
    state: { status: 'authenticated', user: VITALIY },
    logIn: vi.fn(),
    register: vi.fn(),
    startDemo: vi.fn(),
    logOut: onLogOut,
    updateUser: vi.fn(),
  };
}

function renderShell(onLogOut = vi.fn(() => Promise.resolve())) {
  const user = userEvent.setup();
  renderWithQuery(
    <AuthContext value={testAuth(onLogOut)}>
      <I18nProvider>
        <ThemeProvider>
          <AppShell user={VITALIY} onLogOut={onLogOut} />
        </ThemeProvider>
      </I18nProvider>
    </AuthContext>,
  );

  return {
    user,
    onLogOut,
    menuToggle: screen.getByRole('button', { name: 'Відкрити меню' }),
  };
}

describe('AppShell', () => {
  it('keeps the menu out of reach until it is opened', () => {
    renderShell();

    expect(screen.getByRole('navigation', { name: 'Меню' })).toHaveAttribute('inert');
    expect(screen.getByRole('heading', { name: 'Обери чат або почни нову розмову' })).toBeVisible();
  });

  it('opens the menu and focuses the current section', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);

    expect(screen.getByRole('navigation', { name: 'Меню' })).not.toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Чати' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Чати' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Закрити меню' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('closes on Escape and returns focus to the menu button', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.keyboard('{Escape}');

    expect(screen.getByRole('navigation', { name: 'Меню' })).toHaveAttribute('inert');
    expect(menuToggle).toHaveFocus();
  });

  it('closes with the collapse button', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Згорнути меню' }));

    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows who is signed in', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);

    expect(screen.getByText('Віталій Петренко')).toBeInTheDocument();
    expect(screen.getByText('ВП')).toBeInTheDocument();
  });

  it('opens the chosen chat and goes back home from the logo', async () => {
    const { user } = renderShell();
    const olena = await screen.findByRole('button', { name: /^Олена Коваль/ });

    await user.click(olena);
    expect(olena).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('region', { name: 'Чат: Олена Коваль' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'BingoChat: на головний екран' }));
    expect(olena).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('heading', { name: 'Обери чат або почни нову розмову' })).toBeVisible();
  });

  it('logs out from the menu', async () => {
    const { user, onLogOut, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Вийти' }));

    expect(onLogOut).toHaveBeenCalledOnce();
  });
});

describe('chat list width', () => {
  function renderWithBodyWidth(bodyWidth: number) {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ width: bodyWidth }),
    );
    const user = userEvent.setup();
    const logOut = () => Promise.resolve();
    renderWithQuery(
      <AuthContext value={testAuth(logOut)}>
        <AppShell user={VITALIY} onLogOut={logOut} />
      </AuthContext>,
    );

    return { user, resizer: screen.getByRole('separator', { name: 'Ширина списку чатів' }) };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('widens with the arrow keys and remembers the width', async () => {
    const { user, resizer } = renderWithBodyWidth(1400);

    resizer.focus();
    await user.keyboard('{ArrowRight}');

    expect(resizer).toHaveAttribute('aria-valuenow', '368');
    expect(window.localStorage.getItem('bingo.panes')).toBe('{"list":368}');
  });

  it('never gets narrower than the minimum', async () => {
    const { user, resizer } = renderWithBodyWidth(1400);

    resizer.focus();
    await user.keyboard('{ArrowLeft>8/}');

    expect(resizer).toHaveAttribute('aria-valuenow', '260');
  });

  it('leaves enough room for the chat on a narrow window', async () => {
    const { user, resizer } = renderWithBodyWidth(720);

    resizer.focus();
    await user.keyboard('{ArrowRight}');

    expect(resizer).toHaveAttribute('aria-valuenow', '300');
  });

  it('returns to the default width on double click', async () => {
    window.localStorage.setItem('bingo.panes', '{"list":420}');
    const { user, resizer } = renderWithBodyWidth(1400);

    expect(resizer).toHaveAttribute('aria-valuenow', '420');

    await user.dblClick(resizer);

    expect(resizer).toHaveAttribute('aria-valuenow', '352');
  });
});

describe('AppShell sections', () => {
  it('marks a new feedback reply and hides the admin section from users', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);

    expect(screen.getByRole('button', { name: 'Фідбек, є нова відповідь' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Адмінка' })).not.toBeInTheDocument();
  });
});

describe('AppShell appearance', () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.tone;
  });

  it('opens the theme picker from the menu', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Оформлення: вибрати тему' }));

    expect(screen.getByRole('dialog', { name: 'Оформлення' })).toBeVisible();
    expect(screen.getByRole('button', { name: /Аврора/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('applies and remembers the chosen theme', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Оформлення: вибрати тему' }));
    await user.click(screen.getByRole('button', { name: /Порцеляна/ }));

    expect(screen.getByRole('button', { name: /Порцеляна/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.dataset.theme).toBe('l-porcelain');
    expect(window.localStorage.getItem('bingo.theme')).toBe('l-porcelain');
  });

  it('closes the picker and returns focus to the menu button', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Оформлення: вибрати тему' }));
    await user.click(screen.getByRole('button', { name: 'Закрити' }));

    expect(screen.queryByRole('dialog', { name: 'Оформлення' })).not.toBeInTheDocument();
    expect(menuToggle).toHaveFocus();
  });

  it('shows the themes hint only once', async () => {
    const { user } = renderShell();

    await user.click(screen.getByRole('button', { name: 'Пізніше' }));

    expect(screen.queryByText('13 тем оформлення')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('bingo.themesHintSeen')).toBe('1');
  });

  it('opens the picker from the hint', async () => {
    const { user } = renderShell();

    await user.click(screen.getByRole('button', { name: 'Подивитися теми' }));

    expect(screen.getByRole('dialog', { name: 'Оформлення' })).toBeVisible();
    expect(screen.queryByText('13 тем оформлення')).not.toBeInTheDocument();
  });
});

describe('AppShell settings', () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.tone;
  });

  async function openSettings() {
    const shell = renderShell();
    await shell.user.click(shell.menuToggle);
    await shell.user.click(screen.getByRole('button', { name: 'Налаштування' }));
    return shell;
  }

  it('shows the profile in the settings', async () => {
    await openSettings();

    const dialog = screen.getByRole('dialog', { name: 'Налаштування' });
    expect(dialog).toHaveTextContent('Віталій Петренко');
    expect(dialog).toHaveTextContent('@vitaliy.dev');
  });

  it('turns message sounds off and on', async () => {
    const { user } = await openSettings();
    const soundSwitch = screen.getByRole('switch', { name: 'Звуки повідомлень' });

    await user.click(soundSwitch);

    expect(soundSwitch).not.toBeChecked();
    expect(window.localStorage.getItem('bingo.sounds')).toBe('off');
    expect(screen.getByText('BingoChat працює беззвучно')).toBeVisible();

    await user.click(soundSwitch);

    expect(window.localStorage.getItem('bingo.sounds')).toBeNull();
  });

  it('saves the chosen language and tells the server', async () => {
    const { user } = await openSettings();

    await user.click(screen.getByRole('button', { name: /^EN\s*English$/ }));

    expect(screen.getByRole('button', { name: /^EN\s*English$/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(window.localStorage.getItem('bingo.language')).toBe('en');
    expect(updateServerLanguage).toHaveBeenCalledWith('en');
  });

  it('translates the interface at once', async () => {
    const { user } = await openSettings();

    await user.click(screen.getByRole('button', { name: /^EN\s*English$/ }));

    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    expect(document.documentElement).toHaveAttribute('lang', 'en');
  });

  it('opens the theme picker from the settings', async () => {
    const { user } = await openSettings();

    await user.click(screen.getByRole('button', { name: 'Змінити тему' }));

    expect(screen.getByRole('dialog', { name: 'Оформлення' })).toBeVisible();
    expect(screen.queryByRole('dialog', { name: 'Налаштування' })).not.toBeInTheDocument();
  });
});
