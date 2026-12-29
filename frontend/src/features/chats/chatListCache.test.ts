import { describe, expect, it } from 'vitest';
import { chatMessage } from '../messages/testMessages';
import { applyIncomingMessage } from './chatListCache';
import { ANDRIY_CHAT, NOTES_CHAT, OLENA_CHAT } from './testChats';

const CHATS = [NOTES_CHAT, OLENA_CHAT, ANDRIY_CHAT];

describe('applyIncomingMessage', () => {
  it('moves the chat right under the notes with the new preview', () => {
    const message = chatMessage({ chatId: ANDRIY_CHAT.chatId, content: 'Ти тут?' });

    const { chats } = applyIncomingMessage(CHATS, message, true);

    expect(chats.map((chat) => chat.chatId)).toEqual([
      NOTES_CHAT.chatId,
      ANDRIY_CHAT.chatId,
      OLENA_CHAT.chatId,
    ]);
    expect(chats[1]).toMatchObject({ lastMessage: 'Ти тут?', unreadCount: 1 });
  });

  it('reports the first unread message of a chat', () => {
    const message = chatMessage({ chatId: ANDRIY_CHAT.chatId });

    expect(applyIncomingMessage(CHATS, message, true).isFirstUnread).toBe(true);
  });

  it('only counts up when the chat already has unread messages', () => {
    const update = applyIncomingMessage(CHATS, chatMessage({ chatId: OLENA_CHAT.chatId }), true);

    expect(update.isFirstUnread).toBe(false);
    expect(update.chats[1]?.unreadCount).toBe(OLENA_CHAT.unreadCount + 1);
  });

  it('keeps the counter at zero while the chat is being read', () => {
    const update = applyIncomingMessage(CHATS, chatMessage({ chatId: ANDRIY_CHAT.chatId }), false);

    expect(update.chats[1]?.unreadCount).toBe(0);
    expect(update.isFirstUnread).toBe(false);
  });

  it('flags a chat the list does not know yet', () => {
    expect(applyIncomingMessage(CHATS, chatMessage({ chatId: 999 }), true).isKnownChat).toBe(false);
  });
});
