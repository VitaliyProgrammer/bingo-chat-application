import { useCallback, useState } from 'react';
import type { ChatSummary } from '../chats/chatsApi';

const MAX_TOASTS = 3;

export interface MessageToast {
  messageId: number;
  chatId: number;
  chat: ChatSummary | undefined;
  title: string;
  body: string;
}

export function useMessageToasts() {
  const [toasts, setToasts] = useState<MessageToast[]>([]);

  const show = useCallback((toast: MessageToast) => {
    setToasts((current) =>
      [...current.filter((shown) => shown.chatId !== toast.chatId), toast].slice(-MAX_TOASTS),
    );
  }, []);

  const dismiss = useCallback((messageId: number) => {
    setToasts((current) => current.filter((toast) => toast.messageId !== messageId));
  }, []);

  const dismissChat = useCallback((chatId: number) => {
    setToasts((current) => current.filter((toast) => toast.chatId !== chatId));
  }, []);

  return { toasts, show, dismiss, dismissChat };
}
