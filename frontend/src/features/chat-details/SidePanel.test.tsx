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
  leaveGroup,
  moderateGroup,
  removeGroupMember,
  unblockUser,
  type ChatMember,
} from './chatDetailsApi';
import { SidePanel } from './SidePanel';

vi.mock('./chatDetailsApi', () => ({
  fetchChatDetails: vi.fn(),
  fetchBlockedUsers: vi.fn(),
  blockUser: vi.fn(),
  unblockUser: vi.fn(),
  removeGroupMember: vi.fn(() => Promise.resolve()),
  leaveGroup: vi.fn(() => Promise.resolve()),
  moderateGroup: vi.fn(() => Promise.resolve()),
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
    email: null,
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
      blocked: false,
      members: GROUP_MEMBERS,
    });
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} currentUserId={1} isOpen />);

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
      blocked: false,
      members: [member(7, 'Олена Коваль', { nickName: 'olena.koval', isOnline: true })],
    });
    vi.mocked(fetchMessagePage).mockResolvedValue(
      messagePage([chatMessage({ id: 5, content: 'Мітап о 19:00', isPinned: true })]),
    );
    renderWithQuery(<SidePanel chat={OLENA_CHAT} currentUserId={1} isOpen />);

    expect(await screen.findByText('@olena.koval')).toBeInTheDocument();
    expect(screen.getByText('онлайн')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Мітап о 19:00/ })).toBeInTheDocument();
  });

  it('blocks the companion after confirmation', async () => {
    vi.mocked(fetchChatDetails).mockResolvedValue({
      chatId: OLENA_CHAT.chatId,
      createdAt: null,
      blocked: false,
      members: [],
    });
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={OLENA_CHAT} currentUserId={1} isOpen />);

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

  it('lets the admin remove a member after confirming', async () => {
    showGroup();
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} currentUserId={2} isOpen />);

    await user.click(await screen.findByRole('button', { name: 'Дії з учасником Тарас' }));
    await user.click(screen.getByRole('button', { name: 'Видалити з групи' }));
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Видалити' }),
    );

    expect(removeGroupMember).toHaveBeenCalledWith(GROUP_CHAT.chatId, 10);
  });

  it('asks the admin to hand over rights before leaving', async () => {
    showGroup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} currentUserId={2} isOpen />);

    expect(await screen.findByRole('button', { name: 'Вийти з групи' })).toBeDisabled();
    expect(screen.getByText(/спершу зробіть адміном/)).toBeInTheDocument();
  });

  it('lets a member leave without managing others', async () => {
    showGroup();
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} currentUserId={10} isOpen />);

    await user.click(await screen.findByRole('button', { name: 'Вийти з групи' }));
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Вийти' }),
    );

    expect(leaveGroup).toHaveBeenCalledWith(GROUP_CHAT.chatId);
    expect(screen.queryByRole('button', { name: /Дії з учасником/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Додати учасників' })).toBeNull();
  });
  it('lets support block a group with a reason', async () => {
    showGroup();
    const user = userEvent.setup();
    renderWithQuery(<SidePanel chat={GROUP_CHAT} currentUserId={10} isSupport isOpen />);

    await user.click(await screen.findByRole('button', { name: 'Заблокувати групу' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Заблокувати групу' }));
    expect(within(dialog).getByText('Вкажіть причину')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Причина'), 'Спам');
    await user.click(within(dialog).getByRole('button', { name: 'Заблокувати групу' }));

    expect(moderateGroup).toHaveBeenCalledWith(GROUP_CHAT.chatId, true, 'Спам');
  });
});

function showGroup() {
  vi.mocked(fetchChatDetails).mockResolvedValue({
    chatId: GROUP_CHAT.chatId,
    createdAt: null,
    blocked: false,
    members: GROUP_MEMBERS,
  });
}
