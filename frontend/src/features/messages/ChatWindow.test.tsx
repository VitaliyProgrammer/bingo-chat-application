import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { playChirp } from '../../lib/sounds/brandSounds';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { CurrentUser } from '../auth/authApi';
import { fetchChatDetails } from '../chat-details/chatDetailsApi';
import { GROUP_CHAT, OLENA_CHAT } from '../chats/testChats';
import { ChatWindow } from './ChatWindow';
import { fetchMessagePage, markChatOpened, sendMessage } from './messagesApi';
import { chatMessage, messagePage, SIDE_PANEL_CLOSED } from './testMessages';

vi.mock('./messagesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./messagesApi')>()),
  fetchMessagePage: vi.fn(),
  sendMessage: vi.fn(),
  markChatOpened: vi.fn(),
}));
vi.mock('../../lib/sounds/brandSounds', () => ({ playChirp: vi.fn() }));
vi.mock('../chat-details/chatDetailsApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../chat-details/chatDetailsApi')>()),
  fetchChatDetails: vi.fn(),
}));

const CURRENT_USER_ID = 1;
const VITALIY: CurrentUser = {
  id: CURRENT_USER_ID,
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
const FROM_OLENA = chatMessage({ id: 10, senderId: 7, content: 'Привіт! Як справи?' });
const MY_REPLY = chatMessage({
  id: 11,
  senderId: CURRENT_USER_ID,
  senderName: 'Віталій Петренко',
  content: 'Усе добре, дякую!',
  status: 'READ',
  createdAt: '2026-12-29 T 12:05',
});

beforeEach(() => {
  localStorage.clear();
  vi.mocked(markChatOpened).mockResolvedValue(undefined);
  vi.mocked(fetchMessagePage).mockResolvedValue(messagePage([MY_REPLY, FROM_OLENA]));
});

function renderWindow(chat = OLENA_CHAT, currentUser = VITALIY) {
  const user = userEvent.setup();
  renderWithQuery(<ChatWindow chat={chat} currentUser={currentUser} {...SIDE_PANEL_CLOSED} />);
  return { user, field: screen.getByRole('textbox', { name: 'Повідомлення' }) };
}

describe('ChatWindow', () => {
  it('shows the history oldest first with the delivery status under my last message', async () => {
    renderWindow();

    const messages = await screen.findAllByRole('listitem');

    expect(messages.map((message) => message.textContent)).toEqual([
      expect.stringContaining('Привіт! Як справи?'),
      expect.stringContaining('Усе добре, дякую!'),
    ]);
    expect(within(messages[1]!).getByText('Прочитано')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Олена Коваль' })).toBeInTheDocument();
  });

  it('marks the chat as opened', async () => {
    renderWindow();

    await waitFor(() => expect(markChatOpened).toHaveBeenCalledWith(OLENA_CHAT.chatId));
  });

  it('sends on Enter, chirps right away and clears the field', async () => {
    let resolveSend: (message: ReturnType<typeof chatMessage>) => void = () => undefined;
    vi.mocked(sendMessage).mockReturnValue(new Promise((resolve) => (resolveSend = resolve)));
    const { user, field } = renderWindow();
    await screen.findAllByRole('listitem');

    await user.type(field, 'Зустрінемось о сьомій{Enter}');

    expect(sendMessage).toHaveBeenCalledWith({
      chatId: OLENA_CHAT.chatId,
      content: 'Зустрінемось о сьомій',
      replyToMessageId: null,
    });
    expect(playChirp).toHaveBeenCalledOnce();
    expect(field).toHaveValue('');
    expect(screen.getByText('Надсилаємо…')).toBeInTheDocument();

    resolveSend(
      chatMessage({ id: 12, senderId: CURRENT_USER_ID, content: 'Зустрінемось о сьомій' }),
    );

    expect(await screen.findByText('Надіслано')).toBeInTheDocument();
  });

  it('keeps Shift+Enter as a new line', async () => {
    const { user, field } = renderWindow();
    await screen.findAllByRole('listitem');

    await user.type(field, 'Перший рядок{Shift>}{Enter}{/Shift}другий');

    expect(field).toHaveValue('Перший рядок\nдругий');
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it('stays silent when sounds are off', async () => {
    localStorage.setItem('bingo.sounds', 'off');
    vi.mocked(sendMessage).mockResolvedValue(chatMessage({ id: 12, senderId: CURRENT_USER_ID }));
    const { user, field } = renderWindow();
    await screen.findAllByRole('listitem');

    await user.type(field, 'Тихо{Enter}');

    expect(sendMessage).toHaveBeenCalled();
    expect(playChirp).not.toHaveBeenCalled();
  });

  it('returns the text to the field when sending fails', async () => {
    vi.mocked(sendMessage).mockRejectedValue(new Error('offline'));
    const { user, field } = renderWindow();
    await screen.findAllByRole('listitem');

    await user.type(field, 'Не дійде{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося надіслати');
    expect(field).toHaveValue('Не дійде');
    expect(screen.queryByText('Не дійде', { selector: 'p' })).not.toBeInTheDocument();
  });

  it('names the author of other people’s messages in a group', async () => {
    renderWindow(GROUP_CHAT);

    expect(await screen.findByText('Олена Коваль', { selector: 'span' })).toBeInTheDocument();
    expect(screen.queryByText('Віталій Петренко')).not.toBeInTheDocument();
  });

  it('invites to write the first message in an empty chat', async () => {
    vi.mocked(fetchMessagePage).mockResolvedValue(messagePage([]));
    renderWindow();

    expect(await screen.findByText('Повідомлень ще немає. Напишіть першим!')).toBeInTheDocument();
  });

  it('shows a demo visitor their own name in the demo room', async () => {
    renderWindow(GROUP_CHAT, { ...VITALIY, lastName: 'Демо', demo: true });

    expect(screen.getByRole('heading', { level: 2, name: 'Віталій Демо' })).toBeInTheDocument();
    expect(screen.getByText(GROUP_CHAT.userName)).toBeInTheDocument();
    await screen.findAllByRole('listitem');
  });

  it('shows the companion profile from the header', async () => {
    vi.mocked(fetchChatDetails).mockResolvedValue({
      chatId: OLENA_CHAT.chatId,
      createdAt: null,
      blocked: false,
      members: [
        {
          id: OLENA_CHAT.companionId!,
          fullName: OLENA_CHAT.userName,
          nickName: 'olena_k',
          email: 'olena@example.com',
          avatarUrl: null,
          isOnline: false,
          presenceStatus: null,
          isAdmin: false,
        },
      ],
    });
    const { user } = renderWindow();

    await user.click(screen.getByRole('button', { name: 'Показати профіль' }));

    const card = await screen.findByRole('dialog', { name: 'Профіль співрозмовника' });
    expect(await within(card).findByText('@olena_k')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'olena@example.com' })).toHaveAttribute(
      'href',
      'mailto:olena@example.com',
    );

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Профіль співрозмовника' }),
    ).not.toBeInTheDocument();
  });
});
