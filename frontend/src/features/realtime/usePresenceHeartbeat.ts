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
      if (document.visibilityState === 'visible') {
        publish('/app/presence.ping', {});
      }
    }

    function reportVisibility() {
      if (document.visibilityState === 'hidden') {
        publish('/app/presence.lastSeen', {});
      } else {
        ping();
      }
    }

    ping();
    const timer = window.setInterval(ping, PING_INTERVAL_MS);
    document.addEventListener('visibilitychange', reportVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', reportVisibility);
    };
  }, [isConnected, publish]);
}
