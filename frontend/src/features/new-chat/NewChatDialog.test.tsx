import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { createGroupChat, createPrivateChat, searchUsers, type FoundUser } from './newChatApi';
import { NewChatDialog } from './NewChatDialog';

vi.mock('./newChatApi', () => ({
  searchUsers: vi.fn(),
  createPrivateChat: vi.fn(),
  createGroupChat: vi.fn(),
}));

const OLENA: FoundUser = { id: 2, firstName: 'Олена', lastName: 'Коваль', nickName: 'olena' };
const OLEG: FoundUser = { id: 3, firstName: 'Олег', lastName: 'Бондар', nickName: 'oleg' };

beforeEach(() => {
  vi.mocked(searchUsers).mockResolvedValue([OLENA, OLEG]);
  vi.mocked(createPrivateChat).mockResolvedValue({ id: 40 });
  vi.mocked(createGroupChat).mockResolvedValue({ id: 41 });
});

function renderDialog() {
  const onCreated = vi.fn();
  const user = userEvent.setup();
  renderWithQuery(<NewChatDialog onClose={vi.fn()} onCreated={onCreated} />);
  return { user, onCreated };
}

describe('NewChatDialog', () => {
  it('asks for two characters before searching', async () => {
    const { user } = renderDialog();

    await user.type(screen.getByLabelText('Нікнейм'), 'o');

    expect(screen.getByRole('status')).toHaveTextContent('Введіть щонайменше 2 символи');
    expect(searchUsers).not.toHaveBeenCalled();
  });

  it('opens a personal chat with the chosen person', async () => {
    const { user, onCreated } = renderDialog();

    await user.type(screen.getByLabelText('Нікнейм'), '@ole');
    await user.click(await screen.findByRole('button', { name: /Олена Коваль/ }));

    expect(searchUsers).toHaveBeenCalledWith('ole');
    expect(createPrivateChat).toHaveBeenCalledWith(2);
    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledWith(40));
  });

  it('creates a group from the chosen people', async () => {
    const { user, onCreated } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Група' }));
    await user.type(screen.getByLabelText('Назва групи'), 'Java Kyiv');
    await user.type(screen.getByLabelText('Нікнейм'), 'ole');
    await user.click(await screen.findByRole('button', { name: /Олена Коваль/ }));

    const createButton = screen.getByRole('button', { name: 'Створити групу' });
    expect(createButton).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Олег Бондар/ }));
    await user.click(createButton);

    expect(createGroupChat).toHaveBeenCalledWith({
      name: 'Java Kyiv',
      participantIds: [2, 3],
      isPrivate: false,
    });
    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledWith(41));
  });

  it('lets a chosen person be removed', async () => {
    const { user } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Група' }));
    await user.type(screen.getByLabelText('Нікнейм'), 'ole');
    await user.click(await screen.findByRole('button', { name: /Олена Коваль/ }));
    await user.click(screen.getByRole('button', { name: 'Прибрати Олена Коваль' }));

    expect(screen.getByRole('button', { name: /Олена Коваль/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
