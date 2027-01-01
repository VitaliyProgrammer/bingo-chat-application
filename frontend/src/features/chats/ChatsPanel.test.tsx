import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/api/ApiError';
import { renderWithQuery } from '../../test/renderWithQuery';
import { fetchChatList } from './chatsApi';
import { ChatsPanel } from './ChatsPanel';
import { ANDRIY_CHAT, GROUP_CHAT, NOTES_CHAT, OLENA_CHAT } from './testChats';

vi.mock('./chatsApi', () => ({ fetchChatList: vi.fn() }));

const fetchChatListMock = vi.mocked(fetchChatList);
const ALL_CHATS = [NOTES_CHAT, GROUP_CHAT, OLENA_CHAT, ANDRIY_CHAT];

function renderPanel(selectedChatId: number | null = null) {
  const user = userEvent.setup();
  const onSelectChat = vi.fn();
  renderWithQuery(<ChatsPanel selectedChatId={selectedChatId} onSelectChat={onSelectChat} />);
  return { user, onSelectChat };
}

function chatButton(name: string) {
  return screen.getByRole('button', { name: new RegExp(`^${name}`) });
}

function shownChatTitles() {
  const list = screen.getByRole('list', { name: 'Чати' });
  return within(list)
    .getAllByRole('button')
    .map((button) => button.querySelector('.truncate')?.textContent);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 29, 15, 30));
  fetchChatListMock.mockResolvedValue(ALL_CHATS);
});

afterEach(() => {
  vi.useRealTimers();
  fetchChatListMock.mockReset();
});

describe('ChatsPanel', () => {
  it('shows a loading state, then the chats in server order', async () => {
    renderPanel();

    expect(screen.getByRole('status')).toHaveTextContent('Завантажуємо чати…');
    expect(await screen.findByRole('list', { name: 'Чати' })).toBeInTheDocument();
    expect(shownChatTitles()).toEqual([
      'Нотатки',
      'Java Kyiv 2026',
      'Олена Коваль',
      'Андрій Мельник',
    ]);
  });

  it('shows the preview, the activity time and the unread count', async () => {
    renderPanel();

    const group = await screen.findByRole('button', { name: /^Java Kyiv 2026/ });
    expect(group).toHaveTextContent('Назва доповіді: «Outbox»');
    expect(group).toHaveTextContent('5 непрочитаних повідомлень');
    expect(within(group).getByText(/\d\d:\d\d/)).toHaveAttribute(
      'dateTime',
      '2026-12-29T12:05:00.000Z',
    );
    expect(chatButton('Андрій Мельник')).toHaveTextContent('вчора');
    expect(chatButton('Андрій Мельник')).toHaveTextContent('Повідомлень ще немає');
  });

  it('tells screen readers who is online', async () => {
    renderPanel();

    expect(await screen.findByRole('button', { name: /^Олена Коваль.*у мережі$/ })).toBeVisible();
    expect(chatButton('Андрій Мельник')).not.toHaveTextContent('у мережі');
  });

  it('filters unread chats and shows how many there are', async () => {
    const { user } = renderPanel();
    await screen.findByRole('list', { name: 'Чати' });

    await user.click(screen.getByRole('button', { name: 'Нові · 2' }));

    expect(screen.getByRole('button', { name: 'Нові · 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(shownChatTitles()).toEqual(['Java Kyiv 2026', 'Олена Коваль']);
  });

  it('filters groups', async () => {
    const { user } = renderPanel();
    await screen.findByRole('list', { name: 'Чати' });

    await user.click(screen.getByRole('button', { name: 'Групи' }));

    expect(shownChatTitles()).toEqual(['Java Kyiv 2026']);
  });

  it('searches chats by name and says when nothing matches', async () => {
    const { user } = renderPanel();
    await screen.findByRole('list', { name: 'Чати' });
    const search = screen.getByRole('searchbox', { name: 'Пошук чатів' });

    await user.type(search, 'олена');
    expect(shownChatTitles()).toEqual(['Олена Коваль']);

    await user.clear(search);
    await user.type(search, 'тарас');
    expect(screen.getByText('Нічого не знайдено за запитом «тарас»')).toBeInTheDocument();
  });

  it('focuses the search with Ctrl+K', async () => {
    const { user } = renderPanel();
    await screen.findByRole('list', { name: 'Чати' });

    await user.keyboard('{Control>}k{/Control}');

    expect(screen.getByRole('searchbox', { name: 'Пошук чатів' })).toHaveFocus();
  });

  it('selects a chat and marks the selected one', async () => {
    const { user, onSelectChat } = renderPanel(GROUP_CHAT.chatId);
    await screen.findByRole('list', { name: 'Чати' });

    await user.click(chatButton('Олена Коваль'));

    expect(onSelectChat).toHaveBeenCalledWith(OLENA_CHAT.chatId);
    expect(chatButton('Java Kyiv 2026')).toHaveAttribute('aria-current', 'true');
    expect(chatButton('Олена Коваль')).not.toHaveAttribute('aria-current');
  });

  it('says so when there are no chats yet', async () => {
    fetchChatListMock.mockResolvedValue([]);
    renderPanel();

    expect(await screen.findByText('Чатів поки немає')).toBeInTheDocument();
  });

  it('offers a retry when the list fails to load', async () => {
    fetchChatListMock.mockRejectedValueOnce(
      new ApiError(0, 'NETWORK_ERROR', 'Server is unreachable'),
    );
    const { user } = renderPanel();

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити чати.');

    await user.click(screen.getByRole('button', { name: 'Спробувати ще' }));

    expect(await screen.findByRole('list', { name: 'Чати' })).toBeInTheDocument();
  });
});
