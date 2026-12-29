import type { ChatMessage } from './messagesApi';

export type ComposerTarget =
  { kind: 'reply'; message: ChatMessage } | { kind: 'edit'; message: ChatMessage };

const SNIPPET_LENGTH = 80;

export function snippet(content: string) {
  const singleLine = content.replace(/\s+/g, ' ').trim();
  return singleLine.length > SNIPPET_LENGTH
    ? `${singleLine.slice(0, SNIPPET_LENGTH)}…`
    : singleLine;
}
