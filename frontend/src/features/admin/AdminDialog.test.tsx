import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import type { Feedback } from '../feedback/feedbackApi';
import { fetchFeedbackPage, fetchFeedbackStats, updateFeedback } from './adminApi';
import { AdminDialog } from './AdminDialog';

vi.mock('./adminApi', () => ({
  fetchFeedbackPage: vi.fn(),
  fetchFeedbackStats: vi.fn(),
  updateFeedback: vi.fn(),
}));

const NEW_BUG: Feedback = {
  id: 9,
  email: 'olena@example.com',
  type: 'BUG',
  message: 'Не приходить звук',
  status: 'NEW',
  adminReply: null,
  respondedAt: null,
  createdAt: '2026-12-29 T 12:00',
};

beforeEach(() => {
  vi.mocked(fetchFeedbackStats).mockResolvedValue({ pendingFeedbackCount: 1 });
  vi.mocked(fetchFeedbackPage).mockResolvedValue({
    feedback: [NEW_BUG],
    page: 0,
    size: 10,
    totalElements: 1,
    totalPages: 1,
  });
  vi.mocked(updateFeedback).mockResolvedValue({ ...NEW_BUG, status: 'RESOLVED' });
});

describe('AdminDialog', () => {
  it('lists requests with the author email and the pending count', async () => {
    renderWithQuery(<AdminDialog onClose={vi.fn()} />);

    expect(await screen.findByText('Не приходить звук')).toBeVisible();
    expect(screen.getByText('olena@example.com')).toBeVisible();
    expect(await screen.findByText('Звернення користувачів · нових: 1')).toBeVisible();
  });

  it('saves a status with a reply', async () => {
    const user = userEvent.setup();
    renderWithQuery(<AdminDialog onClose={vi.fn()} />);

    await user.selectOptions(await screen.findByRole('combobox'), 'RESOLVED');
    await user.type(screen.getByLabelText('Відповідь'), 'Перевірте вимикач звуку');
    await user.click(screen.getByRole('button', { name: 'Зберегти' }));

    expect(updateFeedback).toHaveBeenCalledWith(9, {
      status: 'RESOLVED',
      adminReply: 'Перевірте вимикач звуку',
    });
    expect(await screen.findByText('Збережено')).toBeVisible();
  });
});
