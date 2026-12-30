export type QuickReminderId = 'inHour' | 'thisEvening' | 'tomorrowMorning';

export interface QuickReminder {
  id: QuickReminderId;
  at: Date;
}

const HOUR_MS = 3_600_000;
const EVENING_HOUR = 18;
const MORNING_HOUR = 9;

export function quickReminders(now = new Date()): QuickReminder[] {
  const inHour = new Date(now.getTime() + HOUR_MS);
  inHour.setSeconds(0, 0);

  const thisEvening = new Date(now);
  thisEvening.setHours(EVENING_HOUR, 0, 0, 0);

  const tomorrowMorning = new Date(now);
  tomorrowMorning.setDate(now.getDate() + 1);
  tomorrowMorning.setHours(MORNING_HOUR, 0, 0, 0);

  const reminders: QuickReminder[] = [{ id: 'inHour', at: inHour }];
  if (thisEvening.getTime() - now.getTime() > HOUR_MS) {
    reminders.push({ id: 'thisEvening', at: thisEvening });
  }
  reminders.push({ id: 'tomorrowMorning', at: tomorrowMorning });
  return reminders;
}

export function toDateTimeInputValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
