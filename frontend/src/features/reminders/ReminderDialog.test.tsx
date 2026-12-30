import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { chatMessage } from '../messages/testMessages';
import { ReminderDialog } from './ReminderDialog';
import { setReminder } from './remindersApi';

vi.mock('./remindersApi', () => ({ setReminder: vi.fn() }));

const NOW = new Date(2026, 11, 30, 14, 0);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  vi.mocked(setReminder).mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
});

function renderDialog() {
  const user = userEvent.setup();
  renderWithQuery(
    <ReminderDialog
      message={chatMessage({ id: 7, content: 'Слайди о 18:00' })}
      onClose={vi.fn()}
    />,
  );
  return user;
}

describe('ReminderDialog', () => {
  it('sets a quick reminder and confirms it', async () => {
    const user = renderDialog();

    await user.click(screen.getByRole('button', { name: /Сьогодні ввечері/ }));

    expect(setReminder).toHaveBeenCalledWith(7, new Date(2026, 11, 30, 18, 0));
    expect(await screen.findByRole('status')).toHaveTextContent('Нагадаємо: Сьогодні, 18:00');
  });

  it('rejects a custom time in the past', async () => {
    const user = renderDialog();

    await user.type(screen.getByLabelText('Свій час'), '2026-12-30T10:00');
    await user.click(screen.getByRole('button', { name: 'Нагадати' }));

    expect(screen.getByText('Оберіть час у майбутньому')).toBeVisible();
    expect(setReminder).not.toHaveBeenCalled();
  });
});
