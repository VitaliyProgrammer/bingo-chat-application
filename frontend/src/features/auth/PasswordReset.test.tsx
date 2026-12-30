import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { ForgotPasswordDialog } from './ForgotPasswordDialog';
import { ResetPasswordPage } from './ResetPasswordPage';
import { requestPasswordReset, resetPassword } from './authApi';
import { ApiError } from '../../lib/api/ApiError';

vi.mock('./authApi', () => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe('ForgotPasswordDialog', () => {
  it('sends a link and confirms without revealing the account', async () => {
    vi.mocked(requestPasswordReset).mockResolvedValue();
    renderWithQuery(<ForgotPasswordDialog initialEmail="olena@example.com" onClose={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Надіслати посилання' }));

    expect(requestPasswordReset).toHaveBeenCalledWith('olena@example.com');
    expect(await screen.findByRole('status')).toHaveTextContent('Якщо акаунт з цим email існує');
  });

  it('validates the email before sending', async () => {
    renderWithQuery(<ForgotPasswordDialog initialEmail="" onClose={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Надіслати посилання' }));

    expect(requestPasswordReset).not.toHaveBeenCalled();
  });
});

describe('ResetPasswordPage', () => {
  async function fillPasswords(password: string, repeat: string) {
    await userEvent.type(screen.getByLabelText('Новий пароль', { selector: 'input' }), password);
    await userEvent.type(screen.getByLabelText('Повторіть пароль'), repeat);
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти пароль' }));
  }

  it('saves the new password with the token', async () => {
    vi.mocked(resetPassword).mockResolvedValue();
    renderWithQuery(<ResetPasswordPage token="link-token" onFinish={vi.fn()} />);

    await fillPasswords('new-secret-123', 'new-secret-123');

    expect(resetPassword).toHaveBeenCalledWith('link-token', 'new-secret-123');
    expect(await screen.findByRole('heading', { name: 'Пароль змінено' })).toBeInTheDocument();
  });

  it('rejects different passwords', async () => {
    renderWithQuery(<ResetPasswordPage token="link-token" onFinish={vi.fn()} />);

    await fillPasswords('new-secret-123', 'other-secret-1');

    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('explains an expired link', async () => {
    vi.mocked(resetPassword).mockRejectedValue(new ApiError(400, 'BAD_REQUEST', 'expired'));
    renderWithQuery(<ResetPasswordPage token="old-token" onFinish={vi.fn()} />);

    await fillPasswords('new-secret-123', 'new-secret-123');

    expect(
      await screen.findByText('Посилання недійсне або застаріло. Попросіть нове.'),
    ).toBeInTheDocument();
  });
});
