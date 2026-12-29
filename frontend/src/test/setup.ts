import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

vi.mock('../lib/realtime/useRealtime', () => ({
  useStompSubscription: vi.fn(),
  usePublish: vi.fn(() => vi.fn()),
}));
