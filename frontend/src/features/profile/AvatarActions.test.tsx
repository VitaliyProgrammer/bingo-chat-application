import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import type { Area, CropperProps } from 'react-easy-crop';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { CurrentUser } from '../auth/authApi';
import { AvatarActions } from './AvatarActions';
import { deleteAvatar, uploadAvatar } from './avatarApi';
import { cropToAvatar } from './cropImage';

const updateUser = vi.fn();

vi.mock('../auth/useAuth', () => ({ useAuth: () => ({ updateUser }) }));
vi.mock('./avatarApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./avatarApi')>()),
  uploadAvatar: vi.fn(),
  deleteAvatar: vi.fn(),
}));
vi.mock('./cropImage', () => ({ cropToAvatar: vi.fn() }));
vi.mock('react-easy-crop', () => ({ default: FakeCropper }));

const CROP_AREA: Area = { x: 10, y: 20, width: 300, height: 300 };

function FakeCropper({ onCropComplete }: Pick<CropperProps, 'onCropComplete'>) {
  useEffect(() => onCropComplete?.(CROP_AREA, CROP_AREA), [onCropComplete]);
  return null;
}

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

const CROPPED_IMAGE = new Blob(['cropped'], { type: 'image/webp' });

beforeEach(() => {
  vi.mocked(cropToAvatar).mockResolvedValue(CROPPED_IMAGE);
  URL.createObjectURL = vi.fn(() => 'blob:photo');
  URL.revokeObjectURL = vi.fn();
  vi.mocked(uploadAvatar).mockResolvedValue('avatars/new.webp');
  vi.mocked(deleteAvatar).mockResolvedValue(undefined);
});

describe('AvatarActions', () => {
  it('uploads a cropped photo and updates the profile', async () => {
    const user = userEvent.setup();
    renderWithQuery(<AvatarActions user={VITALIY} />);

    const photo = new File(['photo'], 'me.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Вибрати фото профілю'), photo);
    await user.click(await screen.findByRole('button', { name: 'Зберегти' }));

    expect(cropToAvatar).toHaveBeenCalledWith(photo, CROP_AREA);
    await vi.waitFor(() => expect(uploadAvatar).toHaveBeenCalledWith(CROPPED_IMAGE));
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
