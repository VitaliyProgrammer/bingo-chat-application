import { useCallback, useEffect, useEffectEvent } from 'react';
import { useRealtimeConnection } from './realtimeContext';

export function useStompSubscription<T>(
  destination: string | null,
  onMessage: (payload: T) => void,
) {
  const { client, isConnected } = useRealtimeConnection();
  const handleMessage = useEffectEvent((body: string) => onMessage(JSON.parse(body) as T));

  useEffect(() => {
    if (!destination || !isConnected) {
      return;
    }
    const subscription = client.subscribe(destination, (frame) => handleMessage(frame.body));

    return () => {
      if (client.connected) {
        subscription.unsubscribe();
      }
    };
  }, [client, destination, isConnected]);
}

export function useIsRealtimeConnected() {
  return useRealtimeConnection().isConnected;
}

export function usePublish() {
  const { client } = useRealtimeConnection();

  return useCallback(
    (destination: string, payload: unknown) => {
      if (client.connected) {
        client.publish({ destination, body: JSON.stringify(payload) });
      }
    },
    [client],
  );
}
