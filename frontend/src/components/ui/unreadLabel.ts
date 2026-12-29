const pluralRules = new Intl.PluralRules('uk');

const UNREAD_WORDS: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'непрочитане повідомлення',
  few: 'непрочитані повідомлення',
  many: 'непрочитаних повідомлень',
};
const UNREAD_WORDS_FALLBACK = 'непрочитаного повідомлення';

export function unreadLabel(count: number) {
  const words = UNREAD_WORDS[pluralRules.select(count)] ?? UNREAD_WORDS_FALLBACK;
  return `${count} ${words}`;
}
