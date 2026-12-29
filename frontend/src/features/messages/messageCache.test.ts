import { describe, expect, it } from 'vitest';
import { markDelivered, markReadBy, settlePending, upsertMessage } from './messageCache';
import { chatMessage, messagePage } from './testMessages';
import { chronologicalMessages, type MessagePages } from './useChatMessages';

const ME = 1;
const OLENA = 7;

function pagesOf(...newestFirst: ReturnType<typeof chatMessage>[]): MessagePages {
  return { pages: [messagePage(newestFirst)], pageParams: [0] };
}

function contents(pages: MessagePages | undefined) {
  return pages ? chronologicalMessages(pages).map((message) => message.content) : [];
}

describe('upsertMessage', () => {
  it('adds a new message as the newest one', () => {
    const pages = pagesOf(chatMessage({ id: 1, content: 'Привіт' }));

    const updated = upsertMessage(pages, chatMessage({ id: 2, content: 'Як справи?' }));

    expect(contents(updated)).toEqual(['Привіт', 'Як справи?']);
  });

  it('replaces an edited message in place', () => {
    const pages = pagesOf(chatMessage({ id: 1, content: 'Привт' }));

    const updated = upsertMessage(pages, chatMessage({ id: 1, content: 'Привіт' }));

    expect(contents(updated)).toEqual(['Привіт']);
  });

  it('takes the place of my pending copy instead of duplicating it', () => {
    const pending = chatMessage({ id: -1, senderId: ME, content: 'Йду', isPending: true });

    const updated = upsertMessage(
      pagesOf(pending),
      chatMessage({ id: 5, senderId: ME, content: 'Йду' }),
    );

    expect(updated && chronologicalMessages(updated).map((message) => message.id)).toEqual([5]);
  });
});

describe('settlePending', () => {
  it('drops the pending copy when the real message arrived first', () => {
    const saved = chatMessage({ id: 5, senderId: ME, content: 'Йду' });
    const pending = chatMessage({ id: -1, senderId: ME, content: 'Йду', isPending: true });

    const updated = settlePending(pagesOf(saved, pending), -1, saved);

    expect(updated && chronologicalMessages(updated).map((message) => message.id)).toEqual([5]);
  });
});

describe('delivery status', () => {
  it('moves a sent message to delivered but never back from read', () => {
    const pages = pagesOf(
      chatMessage({ id: 2, senderId: ME, status: 'READ' }),
      chatMessage({ id: 1, senderId: ME, status: 'SENT' }),
    );

    const updated = markDelivered(markDelivered(pages, 1), 2);

    expect(updated && chronologicalMessages(updated).map((message) => message.status)).toEqual([
      'DELIVERED',
      'READ',
    ]);
  });

  it('marks my messages as read when someone else reads the chat', () => {
    const pages = pagesOf(
      chatMessage({ id: 2, senderId: OLENA, status: 'SENT' }),
      chatMessage({ id: 1, senderId: ME, status: 'DELIVERED' }),
    );

    const updated = markReadBy(pages, OLENA);

    expect(updated && chronologicalMessages(updated).map((message) => message.status)).toEqual([
      'READ',
      'SENT',
    ]);
  });
});
