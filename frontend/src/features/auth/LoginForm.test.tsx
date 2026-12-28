import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/api/ApiError';
import { LoginForm } from './LoginForm';

function renderLoginForm(onSubmit = vi.fn(() => Promise.resolve())) {
  const user = userEvent.setup();
  render(<LoginForm onSubmit={onSubmit} />);

  return {
    onSubmit,
    user,
    emailInput: screen.getByLabelText('Email'),
    passwordInput: screen.getByLabelText('Пароль'),
    submitButton: screen.getByRole('button', { name: 'Увійти' }),
  };
}

describe('LoginForm', () => {
  it('explains every empty field and focuses the first one', async () => {
    const { user, onSubmit, emailInput, passwordInput, submitButton } = renderLoginForm();

    await user.click(submitButton);

    expect(emailInput).toHaveAccessibleDescription('Email не може бути порожнім!');
    expect(passwordInput).toHaveAccessibleDescription('Пароль не може бути порожнім!');
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an email without a domain', async () => {
    const { user, emailInput, passwordInput, submitButton } = renderLoginForm();

    await user.type(emailInput, 'olena@');
    await user.type(passwordInput, 'secret');
    await user.click(submitButton);

    expect(emailInput).toHaveAccessibleDescription('Невірний формат email!');
  });

  it('hides the error as soon as the field is fixed', async () => {
    const { user, emailInput, submitButton } = renderLoginForm();

    await user.click(submitButton);
    await user.type(emailInput, 'olena@example.com');

    expect(emailInput).not.toHaveAccessibleDescription();
    expect(emailInput).toHaveAttribute('aria-invalid', 'false');
  });

  it('submits the trimmed email and the password', async () => {
    const { user, onSubmit, emailInput, passwordInput, submitButton } = renderLoginForm();

    await user.type(emailInput, '  olena@example.com ');
    await user.type(passwordInput, 'secret');
    await user.click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith({ email: 'olena@example.com', password: 'secret' });
  });

  it('shows and hides the password on request', async () => {
    const { user, passwordInput } = renderLoginForm();

    await user.click(screen.getByRole('button', { name: 'Показати пароль' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Сховати пароль' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('shows a wrong password reply from the server above the button', async () => {
    const rejectLogin = vi.fn(() =>
      Promise.reject(new ApiError(401, 'AUTHENTICATION_FAILED', 'Bad credentials')),
    );
    const { user, emailInput, passwordInput, submitButton } = renderLoginForm(rejectLogin);

    await user.type(emailInput, 'olena@example.com');
    await user.type(passwordInput, 'wrong-password');
    await user.click(submitButton);

    expect(await screen.findByRole('alert')).toHaveTextContent('Невірний email або пароль!');
  });

  it('locks the button while the server is answering', async () => {
    let finishLogin = () => undefined as void;
    const slowLogin = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishLogin = resolve;
        }),
    );
    const { user, emailInput, passwordInput, submitButton } = renderLoginForm(slowLogin);

    await user.type(emailInput, 'olena@example.com');
    await user.type(passwordInput, 'Secret123');
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(submitButton).toHaveTextContent('Входимо…');
    finishLogin();
    expect(await screen.findByRole('button', { name: 'Увійти' })).toBeEnabled();
  });
});
