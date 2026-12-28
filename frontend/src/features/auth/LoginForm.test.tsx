import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginForm } from './LoginForm';

function renderLoginForm() {
  const onSubmit = vi.fn();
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

    expect(onSubmit).toHaveBeenCalledWith(
      { email: 'olena@example.com', password: 'secret' },
      expect.anything(),
    );
  });

  it('shows and hides the password on request', async () => {
    const { user, passwordInput } = renderLoginForm();

    await user.click(screen.getByRole('button', { name: 'Показати пароль' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Сховати пароль' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });
});
