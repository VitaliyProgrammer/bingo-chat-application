import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { GROUP_CHAT, OLENA_CHAT } from '../chats/testChats';
import { fetchMessagePage } from '../messages/messagesApi';
import { chatMessage, messagePage } from '../messages/testMessages';
import {
  blockUser,
  fetchBlockedUsers,
  fetchChatDetails,
  unblockUser,
  type ChatMember,
} from './chatDetailsApi';
import { SidePanel } from './SidePanel';

vi.mock('./chatDetailsApi', () => ({
  fetchChatDetails: vi.fn(),
  fetchBlockedUsers: vi.fn(),
  blockUser: vi.fn(),
  unblockUser: vi.fn(),
}));
vi.mock('../messages/messagesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../messages/messagesApi')>()),
  fetchMessagePage: vi.fn(),
}));

function member(id: number, fullName: string, overrides: Partial<ChatMember> = {}): ChatMember {
  return {
    id,
    fullName,
    nickName: null,
    avatarUrl: null,
    isOnline: false,
    presenceStatus: 'був учора',
    isAdmin: false,
    ...overrides,
  };
}

const GROUP_MEMBERS = [
  member(2, 'Марта Бойко', { isAdmin: true, isOnline: true }),
  ...['Тарас', 'Ірина', 'Андрій', 'Олег', 'Софія'].map((name, index) => member(10 + index, name)),
];

beforeEach(() => {
  vi.mocked(fetchMessagePage).mockResolvedValue(messagePage([]));
  vi.mocked(fetchBlockedUsers).mockResolvedValue([]);
  vi.mocked(blockUser).mockResolvedValue(undefined);
  vi.mocked(unblockUser).mockResolvedValue(undefined);
});

describe('SidePanel', () => {
  it('lists group members with the admin first and expands the rest', async () => {
    vi.mocked(fetchChatDetails).mockResolvedValue({
      chatId: GROUP_CHAT.chatId,
      createdAt: '2020-10-02 T 09:00',
      members: GROUP_MEMBERS,
    });
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} isOpen />);

    expect(await screen.findByText('Учасники · 6')).toBeInTheDocument();
    expect(screen.getByText(/створена 02\.10\.20 р\./)).toBeInTheDocument();
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(5);
    expect(within(rows[0]!).getByText('адмін')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Показати всіх 6' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('shows the companion profile and pinned messages', async () => {
    vi.mocked(fetchChatDetails).mockResolvedValue({
      chatId: OLENA_CHAT.chatId,
      createdAt: null,
      members: [member(7, 'Олена Коваль', { nickName: 'olena.koval', isOnline: true })],
    });
    vi.mocked(fetchMessagePage).mockResolvedValue(
      messagePage([chatMessage({ id: 5, content: 'Мітап о 19:00', isPinned: true })]),
    );
    renderWithQuery(<SidePanel chat={OLENA_CHAT} isOpen />);

    expect(await screen.findByText('@olena.koval')).toBeInTheDocument();
    expect(screen.getByText('онлайн')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Мітап о 19:00/ })).toBeInTheDocument();
  });

  it('blocks the companion after confirmation', async () => {
    vi.mocked(fetchChatDetails).mockResolvedValue({
      chatId: OLENA_CHAT.chatId,
      createdAt: null,
      members: [],
    });
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={OLENA_CHAT} isOpen />);

    await user.click(await screen.findByRole('button', { name: 'Заблокувати користувача' }));
    const dialog = screen.getByRole('alertdialog');
    vi.mocked(fetchBlockedUsers).mockResolvedValue([
      { id: 7, firstName: 'Олена', lastName: 'Коваль', nickName: null },
    ]);
    await user.click(within(dialog).getByRole('button', { name: 'Заблокувати' }));

    expect(blockUser).toHaveBeenCalledWith(7);
    expect(
      await screen.findByRole('button', { name: 'Розблокувати користувача' }),
    ).toBeInTheDocument();
  });
});
