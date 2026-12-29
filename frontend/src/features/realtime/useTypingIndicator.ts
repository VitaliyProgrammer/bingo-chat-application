import { useEffect, useState } from 'react';
import { useStompSubscription } from '../../lib/realtime/useRealtime';

const TYPING_TIMEOUT_MS = 6000;
const EXPIRY_CHECK_MS = 1000;

interface TypingEvent {
  chatId: number;
  senderUserId: number;
  senderName: string;
  isTyping: boolean;
}

interface Typist {
  name: string;
  expiresAt: number;
}

export function useTypingIndicator(chatId: number, currentUserId: number) {
  const [typists, setTypists] = useState<ReadonlyMap<number, Typist>>(new Map());

  useStompSubscription<TypingEvent>(`/topic/chat/${chatId}/typing`, (event) => {
    if (event.senderUserId === currentUserId) {
      return;
    }
    setTypists((current) => {
      const next = new Map(current);
      if (event.isTyping) {
        next.set(event.senderUserId, {
          name: event.senderName,
          expiresAt: Date.now() + TYPING_TIMEOUT_MS,
        });
      } else {
        next.delete(event.senderUserId);
      }
      return next;
    });
  });

  useEffect(() => {
    if (typists.size === 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setTypists((current) => {
        const now = Date.now();
        const active = [...current].filter(([, typist]) => typist.expiresAt > now);
        return active.length === current.size ? current : new Map(active);
      });
    }, EXPIRY_CHECK_MS);

    return () => window.clearInterval(timer);
  }, [typists.size]);

  return [...typists.values()].map((typist) => typist.name);
}
