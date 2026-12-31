import { useEffect } from 'react';
import { useIsRealtimeConnected, usePublish } from '../../lib/realtime/useRealtime';

const PING_INTERVAL_MS = 20_000;

export function usePresenceHeartbeat() {
  const isConnected = useIsRealtimeConnected();
  const publish = usePublish();

  useEffect(() => {
    if (!isConnected) {
      return;
    }

    function ping() {
      publish('/app/presence.ping', {});
    }

    function reportLeaving() {
      publish('/app/presence.lastSeen', {});
    }

    ping();
    const timer = window.setInterval(ping, PING_INTERVAL_MS);
    window.addEventListener('pagehide', reportLeaving);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pagehide', reportLeaving);
    };
  }, [isConnected, publish]);
}
