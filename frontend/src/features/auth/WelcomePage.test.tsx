import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { WelcomePage } from './WelcomePage';

function renderWelcomePage() {
  const user = userEvent.setup();
  render(
    <ThemeProvider>
      <WelcomePage
        onLogin={() => Promise.resolve()}
        onRegister={() => Promise.resolve()}
        onStartDemo={() => Promise.resolve()}
      />
    </ThemeProvider>,
  );

  return {
    user,
    registerTab: screen.getByRole('tab', { name: 'Реєстрація' }),
    loginTab: screen.getByRole('tab', { name: 'Вхід' }),
  };
}

describe('WelcomePage', () => {
  it('starts with registration and keeps the login form out of reach', () => {
    const { registerTab, loginTab } = renderWelcomePage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ласкаво просимо!');
    expect(registerTab).toHaveAttribute('aria-selected', 'true');
    expect(loginTab).toHaveAttribute('tabindex', '-1');
    expect(document.getElementById('auth-panel-login')).toHaveAttribute('inert');
  });

  it('switches to login on click', async () => {
    const { user, loginTab } = renderWelcomePage();

    await user.click(loginTab);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('З поверненням!');
    expect(loginTab).toHaveAttribute('aria-selected', 'true');
    expect(document.getElementById('auth-panel-register')).toHaveAttribute('inert');
    expect(document.getElementById('auth-panel-login')).not.toHaveAttribute('inert');
  });

  it('switches tabs with the arrow keys and moves focus along', async () => {
    const { user, registerTab, loginTab } = renderWelcomePage();

    registerTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(loginTab).toHaveFocus();
    expect(loginTab).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowLeft}');

    expect(registerTab).toHaveFocus();
  });

  it('keeps what the user typed when switching back and forth', async () => {
    const { user, registerTab, loginTab } = renderWelcomePage();
    const registerEmail = screen.getAllByLabelText('Email')[0];

    if (!registerEmail) {
      throw new Error('Registration email field is missing');
    }
    await user.type(registerEmail, 'olena@example.com');
    await user.click(loginTab);
    await user.click(registerTab);

    expect(registerEmail).toHaveValue('olena@example.com');
  });

  it('opens the theme picker from the theme button', async () => {
    const { user } = renderWelcomePage();

    await user.click(screen.getByRole('button', { name: 'Змінити тему оформлення' }));

    expect(screen.getByRole('dialog', { name: 'Оформлення' })).toBeVisible();
  });
});
