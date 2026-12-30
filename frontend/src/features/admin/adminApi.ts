import { apiRequest } from '../../lib/api/apiClient';
import type { Feedback, FeedbackStatus } from '../feedback/feedbackApi';

export interface FeedbackPage {
  feedback: Feedback[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface FeedbackStats {
  pendingFeedbackCount: number;
}

export interface FeedbackUpdate {
  status: FeedbackStatus;
  adminReply: string | null;
}

export const ADMIN_PAGE_SIZE = 10;

export function fetchFeedbackPage(page: number) {
  return apiRequest<FeedbackPage>(`/admin/feedback?page=${page}&size=${ADMIN_PAGE_SIZE}`);
}

export function fetchFeedbackStats() {
  return apiRequest<FeedbackStats>('/admin/feedback/stats');
}

export function updateFeedback(feedbackId: number, update: FeedbackUpdate) {
  return apiRequest<Feedback>(`/admin/feedback/${feedbackId}`, { method: 'PATCH', body: update });
}
