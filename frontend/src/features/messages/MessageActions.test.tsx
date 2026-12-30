import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { CurrentUser } from '../auth/authApi';
import { OLENA_CHAT } from '../chats/testChats';
import { ChatWindow } from './ChatWindow';
import {
  deleteMessage,
  editMessage,
  fetchMessagePage,
  markChatOpened,
  pinMessage,
  sendMessage,
  unpinMessage,
} from './messagesApi';
import { chatMessage, messagePage, SIDE_PANEL_CLOSED } from './testMessages';

vi.mock('./messagesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./messagesApi')>()),
  fetchMessagePage: vi.fn(),
  markChatOpened: vi.fn(),
  sendMessage: vi.fn(),
  editMessage: vi.fn(),
  deleteMessage: vi.fn(),
  pinMessage: vi.fn(),
  unpinMessage: vi.fn(),
}));
vi.mock('../../lib/sounds/brandSounds', () => ({ playChirp: vi.fn() }));

const ME = 1;
const VITALIY: CurrentUser = {
  id: ME,
  firstName: 'Віталій',
  lastName: 'Петренко',
  nickName: 'vitaliy.dev',
  email: 'vitaliy@example.com',
  avatarUrl: null,
  demo: false,
  admin: false,
  unreadFeedbackReplies: 0,
  preferredLanguage: 'UK',
};
const FROM_OLENA = chatMessage({ id: 10, content: 'Мітап у четвер о 19:00' });
const MINE = chatMessage({
  id: 11,
  senderId: ME,
  senderName: 'Віталій Петренко',
  content: 'Я буду',
});

beforeEach(() => {
  localStorage.clear();
  vi.mocked(markChatOpened).mockResolvedValue(undefined);
  vi.mocked(fetchMessagePage).mockResolvedValue(messagePage([MINE, FROM_OLENA]));
});

async function renderChat() {
  const user = userEvent.setup();
  renderWithQuery(<ChatWindow chat={OLENA_CHAT} currentUser={VITALIY} {...SIDE_PANEL_CLOSED} />);
  const [olenaRow, myRow] = await screen.findAllByRole('listitem');
  return {
    user,
    olenaRow: olenaRow!,
    myRow: myRow!,
    field: screen.getByRole('textbox', { name: 'Повідомлення' }),
  };
}

async function openMenu(user: ReturnType<typeof userEvent.setup>, row: HTMLElement) {
  await user.click(within(row).getByRole('button', { name: 'Ще дії' }));
  return screen.getByRole('menu', { name: 'Дії з повідомленням' });
}

describe('message actions', () => {
  it('replies with a quote of the original message', async () => {
    vi.mocked(sendMessage).mockResolvedValue(
      chatMessage({ id: 12, senderId: ME, content: 'Займу місце', replyToMessageId: 10 }),
    );
    const { user, olenaRow, field } = await renderChat();

    await user.click(within(olenaRow).getByRole('button', { name: 'Відповісти' }));
    expect(screen.getByText('Відповідь · Олена Коваль')).toBeInTheDocument();
    expect(field).toHaveFocus();
    await user.type(field, 'Займу місце{Enter}');

    expect(sendMessage).toHaveBeenCalledWith({
      chatId: OLENA_CHAT.chatId,
      content: 'Займу місце',
      replyToMessageId: 10,
    });
    expect(screen.queryByText('Відповідь · Олена Коваль')).toBeNull();
    const rows = await screen.findAllByRole('listitem');
    expect(within(rows.at(-1)!).getByRole('button', { name: /Олена Коваль/ })).toHaveTextContent(
      'Мітап у четвер о 19:00',
    );
  });

  it('cancels a reply with Escape', async () => {
    const { user, olenaRow, field } = await renderChat();

    await user.click(within(olenaRow).getByRole('button', { name: 'Відповісти' }));
    await user.type(field, '{Escape}');

    expect(screen.queryByText('Відповідь · Олена Коваль')).toBeNull();
  });

  it('edits only my own message', async () => {
    vi.mocked(editMessage).mockResolvedValue({
      ...MINE,
      content: 'Я буду о 19:15',
      editedAt: '2026-12-29 T 12:10',
    });
    const { user, olenaRow, myRow } = await renderChat();

    expect(
      within(await openMenu(user, olenaRow)).queryByRole('menuitem', { name: 'Редагувати' }),
    ).toBeNull();
    await user.keyboard('{Escape}');

    await user.click(
      within(await openMenu(user, myRow)).getByRole('menuitem', { name: 'Редагувати' }),
    );
    const field = screen.getByRole('textbox', { name: 'Повідомлення' });
    expect(field).toHaveValue('Я буду');
    await user.clear(field);
    await user.type(field, 'Я буду о 19:15{Enter}');

    await waitFor(() => expect(editMessage).toHaveBeenCalledWith(11, 'Я буду о 19:15'));
    expect(await screen.findByText('Я буду о 19:15')).toBeInTheDocument();
    expect(screen.getByText('змінено')).toBeInTheDocument();
    expect(screen.queryByText('Редагування')).toBeNull();
  });

  it('deletes after confirmation', async () => {
    vi.mocked(deleteMessage).mockResolvedValue(undefined);
    const { user, myRow } = await renderChat();

    await user.click(
      within(await openMenu(user, myRow)).getByRole('menuitem', { name: 'Видалити' }),
    );
    const dialog = screen.getByRole('alertdialog', { name: 'Видалити повідомлення?' });
    await user.click(within(dialog).getByRole('button', { name: 'Видалити' }));

    await waitFor(() => expect(deleteMessage).toHaveBeenCalledWith(11));
    await waitFor(() => expect(screen.queryByText('Я буду')).toBeNull());
  });

  it('keeps the message when deletion is cancelled', async () => {
    const { user, myRow } = await renderChat();

    await user.click(
      within(await openMenu(user, myRow)).getByRole('menuitem', { name: 'Видалити' }),
    );
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(deleteMessage).not.toHaveBeenCalled();
    expect(screen.getByText('Я буду')).toBeInTheDocument();
  });

  it('pins and unpins with a banner under the header', async () => {
    vi.mocked(pinMessage).mockResolvedValue({ ...FROM_OLENA, isPinned: true });
    vi.mocked(unpinMessage).mockResolvedValue(FROM_OLENA);
    const { user, olenaRow } = await renderChat();

    await user.click(
      within(await openMenu(user, olenaRow)).getByRole('menuitem', { name: 'Закріпити' }),
    );
    const banner = await screen.findByRole('button', { name: /Закріплено/ });
    expect(banner).toHaveTextContent('Мітап у четвер о 19:00');

    await user.click(
      within(await openMenu(user, olenaRow)).getByRole('menuitem', { name: 'Відкріпити' }),
    );
    await waitFor(() => expect(screen.queryByRole('button', { name: /Закріплено/ })).toBeNull());
    expect(unpinMessage).toHaveBeenCalledWith(10);
  });
});
