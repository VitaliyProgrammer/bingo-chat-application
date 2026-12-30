import { useEffect } from 'react';

const CHAT_PARAM = 'chat';

interface OpenChatMessage {
  type: 'open-chat';
  chatId: number | null;
}

export function readChatFromLink() {
  const chatId = Number(new URLSearchParams(window.location.search).get(CHAT_PARAM));
  return Number.isInteger(chatId) && chatId > 0 ? chatId : null;
}

export function useNotificationChat(openChat: (chatId: number) => void) {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has(CHAT_PARAM)) {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    function handleMessage(event: MessageEvent<OpenChatMessage>) {
      if (event.data?.type === 'open-chat' && event.data.chatId) {
        openChat(event.data.chatId);
      }
    }

    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, [openChat]);
}
