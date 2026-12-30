import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useStompSubscription } from '../../lib/realtime/useRealtime';
import { ReminderToasts } from './ReminderToasts';
import type { DeliveredReminder } from './remindersApi';

vi.mock('../../lib/realtime/useRealtime', () => ({ useStompSubscription: vi.fn() }));
vi.mock('../../lib/sounds/messageNotifier', () => ({ announceFirstUnread: vi.fn() }));

const REMINDER: DeliveredReminder = {
  type: 'REMINDER',
  messageId: 7,
  chatId: 3,
  content: 'Слайди о 18:00',
  reminderAt: '2026-12-30T16:00:00',
};

function renderToasts() {
  const onOpenChat = vi.fn();
  render(<ReminderToasts onOpenChat={onOpenChat} />);
  const deliver = vi.mocked(useStompSubscription).mock.lastCall?.[1] as (
    reminder: DeliveredReminder,
  ) => void;
  return { onOpenChat, deliver };
}

describe('ReminderToasts', () => {
  it('shows a delivered reminder and opens its chat', async () => {
    const user = userEvent.setup();
    const { onOpenChat, deliver } = renderToasts();

    act(() => deliver(REMINDER));
    await user.click(screen.getByRole('button', { name: 'Відкрити чат' }));

    expect(onOpenChat).toHaveBeenCalledWith(3);
    expect(screen.queryByText('Слайди о 18:00')).not.toBeInTheDocument();
  });

  it('can be dismissed', async () => {
    const user = userEvent.setup();
    const { deliver } = renderToasts();

    act(() => deliver(REMINDER));
    expect(screen.getByText('Слайди о 18:00')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Закрити нагадування' }));

    expect(screen.queryByText('Слайди о 18:00')).not.toBeInTheDocument();
  });
});
