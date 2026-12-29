import type { ChatMessage, MessageStatus } from './messagesApi';
import type { MessagePages } from './useChatMessages';

const STATUS_RANK: Record<MessageStatus, number> = { SENT: 0, DELIVERED: 1, READ: 2 };

type Pages = MessagePages | undefined;

export function prependNewest(pages: Pages, message: ChatMessage): Pages {
  const [newestPage, ...olderPages] = pages?.pages ?? [];
  if (!pages || !newestPage) {
    return pages;
  }
  return {
    ...pages,
    pages: [{ ...newestPage, messages: [message, ...newestPage.messages] }, ...olderPages],
  };
}

export function upsertMessage(pages: Pages, incoming: ChatMessage): Pages {
  const existing = findMessage(pages, (message) => message.id === incoming.id);
  if (existing) {
    return replaceMessage(pages, existing.id, incoming);
  }
  const pending = findMessage(
    pages,
    (message) =>
      message.isPending === true &&
      message.senderId === incoming.senderId &&
      message.content === incoming.content,
  );
  if (pending) {
    return replaceMessage(pages, pending.id, incoming);
  }
  return prependNewest(pages, incoming);
}

export function settlePending(pages: Pages, pendingId: number, saved: ChatMessage): Pages {
  const alreadyArrived = findMessage(pages, (message) => message.id === saved.id);
  return alreadyArrived ? removeMessage(pages, pendingId) : replaceMessage(pages, pendingId, saved);
}

export function removeMessage(pages: Pages, id: number): Pages {
  return mapMessages(pages, (messages) => messages.filter((message) => message.id !== id));
}

export function markDelivered(pages: Pages, messageId: number): Pages {
  return mapMessages(pages, (messages) =>
    messages.map((message) =>
      message.id === messageId ? withStatus(message, 'DELIVERED') : message,
    ),
  );
}

export function markReadBy(pages: Pages, readerId: number): Pages {
  return mapMessages(pages, (messages) =>
    messages.map((message) =>
      message.senderId !== readerId && !message.isPending ? withStatus(message, 'READ') : message,
    ),
  );
}

function withStatus(message: ChatMessage, status: MessageStatus): ChatMessage {
  return STATUS_RANK[status] > STATUS_RANK[message.status] ? { ...message, status } : message;
}

function replaceMessage(pages: Pages, id: number, replacement: ChatMessage): Pages {
  return mapMessages(pages, (messages) =>
    messages.map((message) => (message.id === id ? replacement : message)),
  );
}

function findMessage(pages: Pages, matches: (message: ChatMessage) => boolean) {
  for (const page of pages?.pages ?? []) {
    const found = page.messages.find(matches);
    if (found) {
      return found;
    }
  }
  return undefined;
}

function mapMessages(pages: Pages, change: (messages: ChatMessage[]) => ChatMessage[]): Pages {
  if (!pages) {
    return pages;
  }
  return {
    ...pages,
    pages: pages.pages.map((page) => ({ ...page, messages: change(page.messages) })),
  };
}
