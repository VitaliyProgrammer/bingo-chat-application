import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { CurrentUser } from '../auth/authApi';
import { fetchMyFeedback, sendFeedback, type Feedback } from './feedbackApi';
import { FeedbackDialog } from './FeedbackDialog';

vi.mock('./feedbackApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./feedbackApi')>()),
  fetchMyFeedback: vi.fn(),
  sendFeedback: vi.fn(),
}));

const VITALIY: CurrentUser = {
  id: 1,
  firstName: 'Віталій',
  lastName: 'Петренко',
  nickName: 'vitaliy',
  email: 'vitaliy@example.com',
  avatarUrl: null,
  demo: false,
  admin: false,
  unreadFeedbackReplies: 1,
  preferredLanguage: 'UK',
};

const ANSWERED: Feedback = {
  id: 5,
  email: 'vitaliy@example.com',
  type: 'BUG',
  message: 'Тема скидається після входу',
  status: 'RESOLVED',
  adminReply: 'Виправили, дякуємо!',
  respondedAt: '2026-12-29 T 10:00',
  createdAt: '2026-12-28 T 09:00',
};

beforeEach(() => {
  vi.mocked(fetchMyFeedback).mockResolvedValue([ANSWERED]);
  vi.mocked(sendFeedback).mockResolvedValue(ANSWERED);
});

describe('FeedbackDialog', () => {
  it('shows earlier requests with the admin reply', async () => {
    renderWithQuery(<FeedbackDialog user={VITALIY} onClose={vi.fn()} />);

    expect(await screen.findByText('Тема скидається після входу')).toBeVisible();
    expect(screen.getByText('Виправили, дякуємо!')).toBeVisible();
    expect(screen.getByText('Вирішено')).toBeVisible();
  });

  it('needs a message before sending', async () => {
    const user = userEvent.setup();
    renderWithQuery(<FeedbackDialog user={VITALIY} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Надіслати' }));

    expect(screen.getByText('Напишіть кілька слів')).toBeVisible();
    expect(sendFeedback).not.toHaveBeenCalled();
  });

  it('sends the chosen type with the email and message', async () => {
    const user = userEvent.setup();
    renderWithQuery(<FeedbackDialog user={VITALIY} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Ідея' }));
    await user.type(screen.getByLabelText('Повідомлення'), 'Додайте темний режим для сповіщень');
    await user.click(screen.getByRole('button', { name: 'Надіслати' }));

    expect(sendFeedback).toHaveBeenCalledWith(
      {
        email: 'vitaliy@example.com',
        type: 'SUGGESTION',
        message: 'Додайте темний режим для сповіщень',
      },
      expect.anything(),
    );
    expect(await screen.findByText('Дякуємо! Відповідь з’явиться в цьому вікні.')).toBeVisible();
  });
});
