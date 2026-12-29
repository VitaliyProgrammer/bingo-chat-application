const LOCALE = 'uk-UA';
const DAY_MS = 86_400_000;
const DAYS_IN_WEEK = 7;
const SERVER_DATE_TIME = /^\d{4}-\d{2}-\d{2} T \d{2}:\d{2}$/;

const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' });
const weekdayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' });
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
});
const relativeDays = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
const dayMonthFormat = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' });
const fullDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function parseServerDateTime(value: string | null | undefined) {
  if (!value || !SERVER_DATE_TIME.test(value)) {
    return null;
  }
  return new Date(`${value.replace(' T ', 'T')}:00Z`);
}

export function formatChatTime(date: Date, now = new Date()) {
  const daysAgo = calendarDaysBetween(date, now);

  if (daysAgo <= 0) {
    return timeFormat.format(date);
  }
  if (daysAgo === 1) {
    return relativeDays.format(-1, 'day');
  }
  if (daysAgo < DAYS_IN_WEEK) {
    return weekdayFormat.format(date);
  }
  return dateFormat.format(date);
}

export function formatMessageTime(date: Date) {
  return timeFormat.format(date);
}

export function formatDayLabel(date: Date, now = new Date()) {
  const daysAgo = calendarDaysBetween(date, now);

  if (daysAgo <= 1) {
    return capitalize(relativeDays.format(-Math.max(daysAgo, 0), 'day'));
  }
  if (date.getFullYear() === now.getFullYear()) {
    return dayMonthFormat.format(date);
  }
  return fullDateFormat.format(date);
}

export function formatShortDate(date: Date) {
  return `${dateFormat.format(date)} р.`;
}

export function localDayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function capitalize(text: string) {
  return text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
}

function calendarDaysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
