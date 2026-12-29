import { Client } from '@stomp/stompjs';
import { getAccessToken, refreshSession } from '../api/session';

const REALTIME_PATH = '/ws';
const RECONNECT_DELAY_MS = 3000;
const HEARTBEAT_MS = 10_000;

export function createRealtimeClient(onConnectionChange: (isConnected: boolean) => void) {
  let needsFreshToken = false;

  const client = new Client({
    brokerURL: realtimeUrl(),
    reconnectDelay: RECONNECT_DELAY_MS,
    heartbeatIncoming: HEARTBEAT_MS,
    heartbeatOutgoing: HEARTBEAT_MS,
    beforeConnect: async () => {
      if (needsFreshToken || !getAccessToken()) {
        await refreshSession();
        needsFreshToken = false;
      }
      client.connectHeaders = { Authorization: `Bearer ${getAccessToken() ?? ''}` };
    },
    onConnect: () => onConnectionChange(true),
    onWebSocketClose: () => onConnectionChange(false),
    onStompError: () => {
      needsFreshToken = true;
    },
  });

  return client;
}

function realtimeUrl() {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${window.location.host}${REALTIME_PATH}`;
}
