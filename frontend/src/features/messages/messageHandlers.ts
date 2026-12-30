import type { ChatMessage } from './messagesApi';

export interface MessageHandlers {
  react: (messageId: number, emoji: string | null) => void;
  reply: (message: ChatMessage) => void;
  edit: (message: ChatMessage) => void;
  remove: (message: ChatMessage) => void;
  remind: (message: ChatMessage) => void;
  setPinned: (messageId: number, isPinned: boolean) => void;
  jumpTo: (messageId: number) => void;
}

export function messageElementId(messageId: number) {
  return `message-${messageId}`;
}

export function scrollToMessage(messageId: number) {
  document
    .getElementById(messageElementId(messageId))
    ?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
}
