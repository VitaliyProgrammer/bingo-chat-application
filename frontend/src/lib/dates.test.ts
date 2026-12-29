import { describe, expect, it } from 'vitest';
import { formatChatTime, formatDayLabel, parseServerDateTime } from './dates';

const NOW = new Date(2026, 11, 29, 15, 30);

describe('parseServerDateTime', () => {
  it('reads the server format as UTC', () => {
    expect(parseServerDateTime('2026-12-29 T 14:05')?.toISOString()).toBe(
      '2026-12-29T14:05:00.000Z',
    );
  });

  it('returns null for a missing or broken value', () => {
    expect(parseServerDateTime(null)).toBeNull();
    expect(parseServerDateTime('not a date')).toBeNull();
  });
});

describe('formatChatTime', () => {
  it('shows the time for today', () => {
    expect(formatChatTime(new Date(2026, 11, 29, 9, 5), NOW)).toBe('09:05');
  });

  it('says yesterday for the previous calendar day, even a few hours ago', () => {
    expect(formatChatTime(new Date(2026, 11, 28, 23, 50), NOW)).toBe('учора');
  });

  it('shows the weekday within the last week', () => {
    expect(formatChatTime(new Date(2026, 11, 24, 12, 0), NOW)).toBe('чт');
  });

  it('shows the date for older chats', () => {
    expect(formatChatTime(new Date(2026, 9, 2, 12, 0), NOW)).toBe('02.10.26');
  });
});

describe('formatDayLabel', () => {
  it('names today and yesterday', () => {
    expect(formatDayLabel(new Date(2026, 11, 29, 8, 0), NOW)).toBe('Сьогодні');
    expect(formatDayLabel(new Date(2026, 11, 28, 23, 0), NOW)).toBe('Учора');
  });

  it('shows the day and month this year and adds the year before that', () => {
    expect(formatDayLabel(new Date(2026, 11, 24, 12, 0), NOW)).toBe('24 грудня');
    expect(formatDayLabel(new Date(2025, 4, 3, 12, 0), NOW)).toBe('3 травня 2025 р.');
  });
});
