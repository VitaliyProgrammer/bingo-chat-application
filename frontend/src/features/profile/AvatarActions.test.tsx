import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { CurrentUser } from '../auth/authApi';
import { AvatarActions } from './AvatarActions';
import { deleteAvatar, uploadAvatar } from './avatarApi';
import { toSquareAvatar } from './squareImage';

const updateUser = vi.fn();

vi.mock('../auth/useAuth', () => ({ useAuth: () => ({ updateUser }) }));
vi.mock('./avatarApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./avatarApi')>()),
  uploadAvatar: vi.fn(),
  deleteAvatar: vi.fn(),
}));
vi.mock('./squareImage', () => ({ toSquareAvatar: vi.fn() }));

const VITALIY: CurrentUser = {
  id: 1,
  firstName: 'Віталій',
  lastName: 'Петренко',
  nickName: 'vitaliy',
  email: 'vitaliy@example.com',
  avatarUrl: null,
  demo: false,
  admin: false,
  unreadFeedbackReplies: 0,
  preferredLanguage: 'UK',
};

const SQUARE_IMAGE = new Blob(['square'], { type: 'image/webp' });

beforeEach(() => {
  vi.mocked(toSquareAvatar).mockResolvedValue(SQUARE_IMAGE);
  vi.mocked(uploadAvatar).mockResolvedValue('avatars/new.webp');
  vi.mocked(deleteAvatar).mockResolvedValue(undefined);
});

describe('AvatarActions', () => {
  it('uploads a cropped photo and updates the profile', async () => {
    const user = userEvent.setup();
    renderWithQuery(<AvatarActions user={VITALIY} />);

    const photo = new File(['photo'], 'me.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Вибрати фото профілю'), photo);

    expect(toSquareAvatar).toHaveBeenCalledWith(photo);
    expect(uploadAvatar).toHaveBeenCalledWith(SQUARE_IMAGE);
    await vi.waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith({ avatarUrl: 'avatars/new.webp' }),
    );
  });

  it('rejects other file types', async () => {
    const user = userEvent.setup({ applyAccept: false });
    renderWithQuery(<AvatarActions user={VITALIY} />);

    await user.upload(
      screen.getByLabelText('Вибрати фото профілю'),
      new File(['gif'], 'cat.gif', { type: 'image/gif' }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Підходять лише JPEG, PNG або WebP');
    expect(uploadAvatar).not.toHaveBeenCalled();
  });

  it('removes the current photo', async () => {
    const user = userEvent.setup();
    renderWithQuery(<AvatarActions user={{ ...VITALIY, avatarUrl: 'avatars/old.webp' }} />);

    await user.click(screen.getByRole('button', { name: 'Видалити фото' }));

    await vi.waitFor(() => expect(updateUser).toHaveBeenCalledWith({ avatarUrl: null }));
  });

  it('offers no upload to demo accounts', () => {
    renderWithQuery(<AvatarActions user={{ ...VITALIY, demo: true }} />);

    expect(screen.getByText('Фото профілю доступне після реєстрації')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
