import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../../test/renderWithQuery';
import type { CurrentUser } from '../../auth/authApi';
import { GROUP_CHAT, OLENA_CHAT } from '../../chats/testChats';
import { ChatWindow } from '../ChatWindow';
import {
  fetchMessagePage,
  markChatOpened,
  reactToMessage,
  removeReaction,
  type ChatMessage,
} from '../messagesApi';
import { chatMessage, messagePage, SIDE_PANEL_CLOSED } from '../testMessages';

vi.mock('../messagesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../messagesApi')>()),
  fetchMessagePage: vi.fn(),
  markChatOpened: vi.fn(),
  reactToMessage: vi.fn(),
  removeReaction: vi.fn(),
}));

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
};

function showMessages(...newestFirst: ChatMessage[]) {
  vi.mocked(fetchMessagePage).mockResolvedValue(messagePage(newestFirst));
}

beforeEach(() => {
  localStorage.clear();
  vi.mocked(markChatOpened).mockResolvedValue(undefined);
  vi.mocked(reactToMessage).mockImplementation((id, emoji) =>
    Promise.resolve(chatMessage({ id, reactions: [{ emoji, count: 1, userIds: [ME] }] })),
  );
  vi.mocked(removeReaction).mockImplementation((id) => Promise.resolve(chatMessage({ id })));
});

async function renderChat(chat = OLENA_CHAT) {
  const user = userEvent.setup();
  renderWithQuery(<ChatWindow chat={chat} currentUser={VITALIY} {...SIDE_PANEL_CLOSED} />);
  const [message] = await screen.findAllByRole('listitem');
  return { user, message: message! };
}

describe('message reactions', () => {
  it('shows reactions with counts and marks mine', async () => {
    showMessages(
      chatMessage({
        id: 10,
        reactions: [
          { emoji: '🔥', count: 2, userIds: [ME, 7] },
          { emoji: '😂', count: 1, userIds: [7] },
        ],
      }),
    );
    const { message } = await renderChat();

    expect(within(message).getByRole('button', { name: '🔥 2' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(message).getByRole('button', { name: '😂 1' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('takes my reaction back when I click it again', async () => {
    showMessages(chatMessage({ id: 10, reactions: [{ emoji: '🔥', count: 1, userIds: [ME] }] }));
    const { user, message } = await renderChat();

    await user.click(within(message).getByRole('button', { name: '🔥 1' }));

    await waitFor(() => expect(removeReaction).toHaveBeenCalledWith(10));
    await waitFor(() => expect(within(message).queryByRole('button', { name: '🔥 1' })).toBeNull());
  });

  it('likes with a double click', async () => {
    showMessages(chatMessage({ id: 10, content: 'Мітап у четвер' }));
    const { user } = await renderChat();

    await user.dblClick(screen.getByText('Мітап у четвер'));

    await waitFor(() => expect(reactToMessage).toHaveBeenCalledWith(10, '❤️'));
    expect(await screen.findByRole('button', { name: '❤️ 1' })).toBeInTheDocument();
  });

  it('picks a quick reaction and closes the picker', async () => {
    showMessages(chatMessage({ id: 10 }));
    const { user, message } = await renderChat();

    await user.click(within(message).getByRole('button', { name: 'Додати реакцію' }));
    const picker = screen.getByRole('dialog', { name: 'Вибір реакції' });
    await user.click(within(picker).getByRole('button', { name: 'вогонь круто' }));

    expect(reactToMessage).toHaveBeenCalledWith(10, '🔥');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(message).getByRole('button', { name: 'Додати реакцію' })).toHaveFocus();
  });

  it('searches the full picker', async () => {
    showMessages(chatMessage({ id: 10 }));
    const { user, message } = await renderChat();

    await user.click(within(message).getByRole('button', { name: 'Додати реакцію' }));
    await user.click(screen.getByRole('button', { name: 'Усі реакції' }));
    await user.type(screen.getByPlaceholderText(/Пошук/), 'ракета');

    expect(screen.getByRole('button', { name: 'ракета реліз' })).toBeInTheDocument();
    expect(screen.queryAllByRole('button', { name: /серце/ })).toHaveLength(0);
  });

  it('allows only existing reactions once a group has eight', async () => {
    const eight = ['👍', '❤️', '🔥', '😂', '😮', '😢', '🙏', '🎉'].map((emoji, index) => ({
      emoji,
      count: 1,
      userIds: [100 + index],
    }));
    showMessages(chatMessage({ id: 10, chatId: GROUP_CHAT.chatId, reactions: eight }));
    const { user, message } = await renderChat(GROUP_CHAT);

    await user.click(within(message).getByRole('button', { name: 'Додати реакцію' }));
    await user.click(screen.getByRole('button', { name: 'Усі реакції' }));
    await user.type(screen.getByPlaceholderText(/Пошук/), 'ракета');
    await user.click(screen.getByRole('button', { name: 'ракета реліз' }));

    expect(reactToMessage).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'ракета реліз' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('closes the picker with Escape', async () => {
    showMessages(chatMessage({ id: 10 }));
    const { user, message } = await renderChat();

    await user.click(within(message).getByRole('button', { name: 'Додати реакцію' }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
