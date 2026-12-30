import type { Messages } from '../../lib/i18n/messages/uk';

export function typingText(names: string[], messages: Messages['typing']) {
  const firstNames = names.map((name) => name.split(' ')[0] ?? name);
  const [first, second] = firstNames;

  if (!first) {
    return '';
  }
  if (firstNames.length === 1) {
    return messages.one(first);
  }
  if (firstNames.length === 2 && second) {
    return messages.two(first, second);
  }
  return messages.many;
}
