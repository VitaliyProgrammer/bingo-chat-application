import { apiRequest } from '../../lib/api/apiClient';

export const FEEDBACK_TYPES = ['BUG', 'SUGGESTION', 'QUESTION'] as const;
export const FEEDBACK_STATUSES = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'] as const;

export type FeedbackType = (typeof FEEDBACK_TYPES)[number];
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export interface Feedback {
  id: number;
  email: string;
  type: FeedbackType;
  message: string;
  status: FeedbackStatus;
  adminReply: string | null;
  respondedAt: string | null;
  createdAt: string;
}

export interface NewFeedback {
  email: string;
  type: FeedbackType;
  message: string;
}

export const MY_FEEDBACK_QUERY_KEY = ['feedback', 'my'] as const;
export const FEEDBACK_MAX_LENGTH = 5000;

export function fetchMyFeedback() {
  return apiRequest<Feedback[]>('/feedback/my');
}

export function sendFeedback(feedback: NewFeedback) {
  return apiRequest<Feedback>('/feedback', { method: 'POST', body: feedback });
}
