import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { CurrentUser } from '../auth/authApi';
import { AppShell } from './AppShell';

const VITALIY: CurrentUser = {
  id: 1,
  firstName: 'Віталій',
  lastName: 'Петренко',
  nickName: 'vitaliy.dev',
  email: 'vitaliy@example.com',
  avatarUrl: null,
};

function renderShell(onLogOut = vi.fn(() => Promise.resolve())) {
  const user = userEvent.setup();
  render(<AppShell user={VITALIY} onLogOut={onLogOut} />);

  return {
    user,
    onLogOut,
    menuToggle: screen.getByRole('button', { name: 'Відкрити меню' }),
  };
}

describe('AppShell', () => {
  it('keeps the menu out of reach until it is opened', () => {
    renderShell();

    expect(screen.getByRole('navigation', { name: 'Меню' })).toHaveAttribute('inert');
    expect(screen.getByRole('heading', { name: 'Обери чат або почни нову розмову' })).toBeVisible();
  });

  it('opens the menu and focuses the current section', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);

    expect(screen.getByRole('navigation', { name: 'Меню' })).not.toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Чати' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Чати' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Закрити меню' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('closes on Escape and returns focus to the menu button', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.keyboard('{Escape}');

    expect(screen.getByRole('navigation', { name: 'Меню' })).toHaveAttribute('inert');
    expect(menuToggle).toHaveFocus();
  });

  it('closes with the collapse button', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Згорнути меню' }));

    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows who is signed in', async () => {
    const { user, menuToggle } = renderShell();

    await user.click(menuToggle);

    expect(screen.getByText('Віталій Петренко')).toBeInTheDocument();
    expect(screen.getByText('ВП')).toBeInTheDocument();
  });

  it('logs out from the menu', async () => {
    const { user, onLogOut, menuToggle } = renderShell();

    await user.click(menuToggle);
    await user.click(screen.getByRole('button', { name: 'Вийти' }));

    expect(onLogOut).toHaveBeenCalledOnce();
  });
});
