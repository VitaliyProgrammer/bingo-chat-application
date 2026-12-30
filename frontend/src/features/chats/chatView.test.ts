import { describe, expect, it } from 'vitest';
import { chatKind, chatTitle, countUnreadChats, visibleChats } from './chatView';
import { ANDRIY_CHAT, GROUP_CHAT, NOTES_CHAT, OLENA_CHAT } from './testChats';

const CHATS = [NOTES_CHAT, GROUP_CHAT, OLENA_CHAT, ANDRIY_CHAT];

describe('chatKind', () => {
  it('tells notes, groups and people apart', () => {
    expect(chatKind(NOTES_CHAT)).toBe('notes');
    expect(chatKind(GROUP_CHAT)).toBe('group');
    expect(chatKind(OLENA_CHAT)).toBe('person');
  });
});

describe('chatTitle', () => {
  it('names the saved-messages chat with the given title', () => {
    expect(chatTitle(NOTES_CHAT, 'Нотатки')).toBe('Нотатки');
    expect(chatTitle(GROUP_CHAT, 'Нотатки')).toBe('Java Kyiv 2026');
  });
});

describe('visibleChats', () => {
  it('keeps every chat for "all"', () => {
    expect(visibleChats(CHATS, 'all', '', 'Нотатки')).toEqual(CHATS);
  });

  it('keeps chats with unread messages for "unread"', () => {
    expect(visibleChats(CHATS, 'unread', '', 'Нотатки')).toEqual([GROUP_CHAT, OLENA_CHAT]);
  });

  it('keeps only groups for "groups"', () => {
    expect(visibleChats(CHATS, 'groups', '', 'Нотатки')).toEqual([GROUP_CHAT]);
  });

  it('searches by title, ignoring case and spaces', () => {
    expect(visibleChats(CHATS, 'all', '  олена ', 'Нотатки')).toEqual([OLENA_CHAT]);
    expect(visibleChats(CHATS, 'all', 'нотат', 'Нотатки')).toEqual([NOTES_CHAT]);
  });

  it('combines the search with the filter', () => {
    expect(visibleChats(CHATS, 'groups', 'олена', 'Нотатки')).toEqual([]);
  });
});

describe('countUnreadChats', () => {
  it('counts chats, not messages', () => {
    expect(countUnreadChats(CHATS)).toBe(2);
  });
});
