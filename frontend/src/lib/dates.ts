import { LOCALES, readLanguage } from './i18n/language';

const DAY_MS = 86_400_000;
const DAYS_IN_WEEK = 7;
const SERVER_DATE_TIME = /^\d{4}-\d{2}-\d{2} T \d{2}:\d{2}$/;
const SHORT_DATE_SUFFIX = { uk: ' р.', en: '', ru: ' г.' };
const YESTERDAY = { uk: 'вчора', en: 'yesterday', ru: 'вчера' };

function createFormats(locale: string) {
  return {
    time: new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    date: new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: '2-digit' }),
    relativeDays: new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }),
    dayMonth: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }),
    fullDate: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
  };
}

const formatsByLocale = new Map<string, ReturnType<typeof createFormats>>();

function formats() {
  const locale = LOCALES[readLanguage()];
  let localeFormats = formatsByLocale.get(locale);
  if (!localeFormats) {
    localeFormats = createFormats(locale);
    formatsByLocale.set(locale, localeFormats);
  }
  return localeFormats;
}

export function parseServerDateTime(value: string | null | undefined) {
  if (!value || !SERVER_DATE_TIME.test(value)) {
    return null;
  }
  return new Date(`${value.replace(' T ', 'T')}:00Z`);
}

export function formatChatTime(date: Date, now = new Date()) {
  const daysAgo = calendarDaysBetween(date, now);

  if (daysAgo <= 0) {
    return formats().time.format(date);
  }
  if (daysAgo === 1) {
    return YESTERDAY[readLanguage()];
  }
  if (daysAgo < DAYS_IN_WEEK) {
    return formats().weekday.format(date);
  }
  return formats().date.format(date);
}

export function formatMessageTime(date: Date) {
  return formats().time.format(date);
}

export function formatDayLabel(date: Date, now = new Date()) {
  const daysAgo = calendarDaysBetween(date, now);

  if (daysAgo === 1) {
    return capitalize(YESTERDAY[readLanguage()]);
  }
  if (daysAgo <= 0) {
    return capitalize(formats().relativeDays.format(0, 'day'));
  }
  if (date.getFullYear() === now.getFullYear()) {
    return formats().dayMonth.format(date);
  }
  return formats().fullDate.format(date);
}

export function formatMoment(date: Date, now = new Date()) {
  const daysAhead = calendarDaysBetween(now, date);
  const day =
    daysAhead >= 0 && daysAhead <= 1
      ? capitalize(formats().relativeDays.format(daysAhead, 'day'))
      : formats().dayMonth.format(date);
  return `${day}, ${formats().time.format(date)}`;
}

export function toServerDateTime(date: Date) {
  return date.toISOString().slice(0, 19);
}

export function formatShortDate(date: Date) {
  return `${formats().date.format(date)}${SHORT_DATE_SUFFIX[readLanguage()]}`;
}

export function localDayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function capitalize(text: string) {
  return text.charAt(0).toLocaleUpperCase(LOCALES[readLanguage()]) + text.slice(1);
}

function calendarDaysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
