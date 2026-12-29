import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRealtimeClient } from './realtimeClient';
import { RealtimeContext } from './realtimeContext';

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [client] = useState(() => createRealtimeClient(setIsConnected));

  useEffect(() => {
    client.activate();

    return () => {
      void client.deactivate();
    };
  }, [client]);

  const connection = useMemo(() => ({ client, isConnected }), [client, isConnected]);

  return <RealtimeContext value={connection}>{children}</RealtimeContext>;
}
