import type { Client } from '@stomp/stompjs';
import { createContext, use } from 'react';

export interface RealtimeConnection {
  client: Client;
  isConnected: boolean;
}

export const RealtimeContext = createContext<RealtimeConnection | null>(null);

export function useRealtimeConnection() {
  const connection = use(RealtimeContext);
  if (!connection) {
    throw new Error('useRealtimeConnection must be used inside RealtimeProvider');
  }
  return connection;
}
