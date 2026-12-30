import { describe, expect, it } from 'vitest';
import { quickReminders, toDateTimeInputValue } from './reminderTimes';

describe('quickReminders', () => {
  it('offers this evening while it is more than an hour away', () => {
    const reminders = quickReminders(new Date(2026, 11, 30, 14, 20, 35));

    expect(reminders.map((reminder) => reminder.id)).toEqual([
      'inHour',
      'thisEvening',
      'tomorrowMorning',
    ]);
    expect(reminders[0]?.at).toEqual(new Date(2026, 11, 30, 15, 20));
    expect(reminders[1]?.at).toEqual(new Date(2026, 11, 30, 18, 0));
    expect(reminders[2]?.at).toEqual(new Date(2026, 11, 31, 9, 0));
  });

  it('skips this evening late in the day', () => {
    const reminders = quickReminders(new Date(2026, 11, 31, 17, 30));

    expect(reminders.map((reminder) => reminder.id)).toEqual(['inHour', 'tomorrowMorning']);
    expect(reminders[1]?.at).toEqual(new Date(2027, 0, 1, 9, 0));
  });
});

describe('toDateTimeInputValue', () => {
  it('formats a local date for a datetime-local input', () => {
    expect(toDateTimeInputValue(new Date(2026, 0, 5, 7, 3))).toBe('2026-01-05T07:03');
  });
});
