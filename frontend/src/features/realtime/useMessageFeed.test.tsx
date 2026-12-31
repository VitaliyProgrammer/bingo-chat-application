import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { showWhileHidden } from '../../lib/push/backgroundNotification';
import { usePublish, useStompSubscription } from '../../lib/realtime/useRealtime';
import { announceFirstUnread } from '../../lib/sounds/messageNotifier';
import type { ChatSummary } from '../chats/chatsApi';
import { ANDRIY_CHAT, NOTES_CHAT } from '../chats/testChats';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import type { ChatMessage } from '../messages/messagesApi';
import { chatMessage } from '../messages/testMessages';
import { useMessageFeed } from './useMessageFeed';

vi.mock('../../lib/sounds/messageNotifier', () => ({ announceFirstUnread: vi.fn() }));
vi.mock('../../lib/push/backgroundNotification', () => ({
  showWhileHidden: vi.fn(() => Promise.resolve()),
}));

const publish = vi.fn();
const showToast = vi.fn();
const CURRENT_USER_ID = 1;
let deliver: (message: ChatMessage) => void = () => undefined;

beforeEach(() => {
  publish.mockClear();
  showToast.mockClear();
  vi.mocked(announceFirstUnread).mockClear();
  vi.mocked(showWhileHidden).mockClear();
  vi.mocked(usePublish).mockReturnValue(publish);
  vi.mocked(useStompSubscription).mockImplementation((_destination, onMessage) => {
    deliver = onMessage;
  });
});

function FeedListener({ openChatId }: { openChatId: number | null }) {
  useMessageFeed(openChatId, { currentUserId: CURRENT_USER_ID, onToast: showToast });
  return null;
}

function renderFeed(openChatId: number | null) {
  const queryClient = new QueryClient();
  queryClient.setQueryData<ChatSummary[]>(CHATS_QUERY_KEY, [NOTES_CHAT, ANDRIY_CHAT]);
  render(
    <QueryClientProvider client={queryClient}>
      <FeedListener openChatId={openChatId} />
    </QueryClientProvider>,
  );
  return queryClient;
}

describe('useMessageFeed', () => {
  it('shows a glass toast for another chat while the tab is visible', () => {
    renderFeed(null);

    act(() => deliver(chatMessage({ id: 41, chatId: ANDRIY_CHAT.chatId, content: 'Ти тут?' })));

    expect(showToast).toHaveBeenCalledWith({
      messageId: 41,
      chatId: ANDRIY_CHAT.chatId,
      chat: ANDRIY_CHAT,
      title: 'Олена Коваль',
      body: 'Ти тут?',
    });
    expect(showWhileHidden).not.toHaveBeenCalled();
  });

  it('asks for a system notification while the tab is hidden', async () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    renderFeed(null);

    act(() => deliver(chatMessage({ id: 42, chatId: ANDRIY_CHAT.chatId, content: 'Ти тут?' })));

    await vi.waitFor(() =>
      expect(showWhileHidden).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Олена Коваль',
          body: 'Ти тут?',
          chatId: ANDRIY_CHAT.chatId,
        }),
      ),
    );
    expect(showToast).not.toHaveBeenCalled();
    visibility.mockRestore();
  });

  it('stays quiet about my own messages', () => {
    renderFeed(null);

    act(() =>
      deliver(chatMessage({ id: 43, chatId: ANDRIY_CHAT.chatId, senderId: CURRENT_USER_ID })),
    );

    expect(showToast).not.toHaveBeenCalled();
  });

  it('confirms delivery, counts the message and dings once for another chat', () => {
    const queryClient = renderFeed(null);
    const message = chatMessage({ id: 40, chatId: ANDRIY_CHAT.chatId, content: 'Привіт!' });

    act(() => deliver(message));

    expect(publish).toHaveBeenCalledWith('/app/chat.ack', {
      messageId: 40,
      chatId: ANDRIY_CHAT.chatId,
    });
    expect(announceFirstUnread).toHaveBeenCalledOnce();
    expect(queryClient.getQueryData<ChatSummary[]>(CHATS_QUERY_KEY)?.[1]).toMatchObject({
      chatId: ANDRIY_CHAT.chatId,
      unreadCount: 1,
      lastMessage: 'Привіт!',
    });
  });

  it('marks the open chat as read without a sound', () => {
    renderFeed(ANDRIY_CHAT.chatId);

    act(() => deliver(chatMessage({ id: 41, chatId: ANDRIY_CHAT.chatId })));

    expect(publish).toHaveBeenCalledWith('/app/chat.read', { chatId: ANDRIY_CHAT.chatId });
    expect(announceFirstUnread).not.toHaveBeenCalled();
  });
});
