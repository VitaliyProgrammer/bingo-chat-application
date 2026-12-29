import { useEffect, useRef } from 'react';
import { usePublish } from '../../lib/realtime/useRealtime';

const REPEAT_AFTER_MS = 3000;
const IDLE_AFTER_MS = 4000;

export function useTypingNotifier(chatId: number) {
  const publish = usePublish();
  const lastSentAtRef = useRef(0);
  const idleTimerRef = useRef<number | undefined>(undefined);

  function sendTyping(isTyping: boolean) {
    publish('/app/chat.typing', { chatId, isTyping });
  }

  function stopTyping() {
    window.clearTimeout(idleTimerRef.current);
    if (lastSentAtRef.current !== 0) {
      lastSentAtRef.current = 0;
      sendTyping(false);
    }
  }

  function noteTyping() {
    const now = Date.now();
    if (now - lastSentAtRef.current > REPEAT_AFTER_MS) {
      lastSentAtRef.current = now;
      sendTyping(true);
    }
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(stopTyping, IDLE_AFTER_MS);
  }

  useEffect(() => () => window.clearTimeout(idleTimerRef.current), []);

  return { noteTyping, stopTyping };
}
