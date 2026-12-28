import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/api/ApiError';
import { RegisterForm } from './RegisterForm';

function renderRegisterForm(onSubmit = vi.fn(() => Promise.resolve())) {
  const user = userEvent.setup();
  render(<RegisterForm onSubmit={onSubmit} />);

  return {
    onSubmit,
    user,
    firstNameInput: screen.getByLabelText("Ім'я"),
    lastNameInput: screen.getByLabelText('Прізвище'),
    nickNameInput: screen.getByLabelText('Нікнейм'),
    emailInput: screen.getByLabelText('Email'),
    passwordInput: screen.getByLabelText('Пароль'),
    repeatPasswordInput: screen.getByLabelText('Повторіть пароль'),
    submitButton: screen.getByRole('button', { name: 'Створити акаунт' }),
  };
}

async function fillValidForm(form: ReturnType<typeof renderRegisterForm>) {
  await form.user.type(form.firstNameInput, 'Олена');
  await form.user.type(form.lastNameInput, 'Коваль');
  await form.user.type(form.nickNameInput, 'olena.k');
  await form.user.type(form.emailInput, 'olena@example.com');
  await form.user.type(form.passwordInput, 'Secret123');
  await form.user.type(form.repeatPasswordInput, 'Secret123');
}

describe('RegisterForm', () => {
  it('explains every empty field with the backend wording', async () => {
    const form = renderRegisterForm();

    await form.user.click(form.submitButton);

    expect(form.firstNameInput).toHaveAccessibleDescription("Ім'я не може бути порожнім!");
    expect(form.lastNameInput).toHaveAccessibleDescription('Прізвище не може бути порожнім!');
    expect(form.nickNameInput).toHaveAccessibleDescription('Нікнейм не може бути порожнім!');
    expect(form.emailInput).toHaveAccessibleDescription('Email не може бути порожнім!');
    expect(form.passwordInput).toHaveAccessibleDescription('Пароль не може бути порожнім!');
    expect(form.repeatPasswordInput).toHaveAccessibleDescription(
      'Повторення пароля не може бути порожнім!',
    );
    expect(form.firstNameInput).toHaveFocus();
    expect(form.onSubmit).not.toHaveBeenCalled();
  });

  it('checks the length of names and the password', async () => {
    const form = renderRegisterForm();

    await form.user.type(form.firstNameInput, 'В');
    await form.user.type(form.passwordInput, 'short');
    await form.user.click(form.submitButton);

    expect(form.firstNameInput).toHaveAccessibleDescription(
      "Ім'я має містити від 2 до 50 символів!",
    );
    expect(form.passwordInput).toHaveAccessibleDescription(
      'Пароль має містити щонайменше 8 символів!',
    );
  });

  it('reports different passwords on the repeat field', async () => {
    const form = renderRegisterForm();

    await form.user.type(form.passwordInput, 'Secret123');
    await form.user.type(form.repeatPasswordInput, 'Secret124');
    await form.user.click(form.submitButton);

    expect(form.repeatPasswordInput).toHaveAccessibleDescription('Паролі не збігаються!');
  });

  it('shows a taken email under the email field', async () => {
    const rejectRegistration = vi.fn(() =>
      Promise.reject(new ApiError(409, 'EMAIL_TAKEN', 'Email already exists!')),
    );
    const form = renderRegisterForm(rejectRegistration);

    await fillValidForm(form);
    await form.user.click(form.submitButton);

    expect(form.emailInput).toHaveAccessibleDescription('Цей email вже зареєстровано!');
    expect(form.emailInput).toHaveFocus();
  });

  it('submits trimmed values that match the registration request', async () => {
    const form = renderRegisterForm();

    await form.user.type(form.firstNameInput, ' Олена ');
    await form.user.type(form.lastNameInput, 'Коваль');
    await form.user.type(form.nickNameInput, 'olena.k');
    await form.user.type(form.emailInput, 'olena@example.com');
    await form.user.type(form.passwordInput, 'Secret123');
    await form.user.type(form.repeatPasswordInput, 'Secret123');
    await form.user.click(form.submitButton);

    expect(form.onSubmit).toHaveBeenCalledWith({
      firstName: 'Олена',
      lastName: 'Коваль',
      nickName: 'olena.k',
      email: 'olena@example.com',
      password: 'Secret123',
      repeatPassword: 'Secret123',
    });
  });
});
