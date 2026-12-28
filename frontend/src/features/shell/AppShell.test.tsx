import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

describe('chat list width', () => {
  function renderWithBodyWidth(bodyWidth: number) {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
      DOMRect.fromRect({ width: bodyWidth }),
    );
    const user = userEvent.setup();
    render(<AppShell user={VITALIY} onLogOut={() => Promise.resolve()} />);

    return { user, resizer: screen.getByRole('separator', { name: 'Ширина списку чатів' }) };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('widens with the arrow keys and remembers the width', async () => {
    const { user, resizer } = renderWithBodyWidth(1400);

    resizer.focus();
    await user.keyboard('{ArrowRight}');

    expect(resizer).toHaveAttribute('aria-valuenow', '368');
    expect(window.localStorage.getItem('bingo.panes')).toBe('{"list":368}');
  });

  it('never gets narrower than the minimum', async () => {
    const { user, resizer } = renderWithBodyWidth(1400);

    resizer.focus();
    await user.keyboard('{ArrowLeft>8/}');

    expect(resizer).toHaveAttribute('aria-valuenow', '260');
  });

  it('leaves enough room for the chat on a narrow window', async () => {
    const { user, resizer } = renderWithBodyWidth(720);

    resizer.focus();
    await user.keyboard('{ArrowRight}');

    expect(resizer).toHaveAttribute('aria-valuenow', '300');
  });

  it('returns to the default width on double click', async () => {
    window.localStorage.setItem('bingo.panes', '{"list":420}');
    const { user, resizer } = renderWithBodyWidth(1400);

    expect(resizer).toHaveAttribute('aria-valuenow', '420');

    await user.dblClick(resizer);

    expect(resizer).toHaveAttribute('aria-valuenow', '352');
  });
});
