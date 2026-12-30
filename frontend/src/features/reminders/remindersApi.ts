import { apiRequest } from '../../lib/api/apiClient';
import { toServerDateTime } from '../../lib/dates';

export interface DeliveredReminder {
  type: 'REMINDER';
  messageId: number;
  chatId: number;
  content: string;
  reminderAt: string;
}

export function setReminder(messageId: number, remindAt: Date) {
  return apiRequest<void>(`/notes/${messageId}/reminder`, {
    method: 'POST',
    body: { reminderAt: toServerDateTime(remindAt) },
  });
}
