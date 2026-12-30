import { apiRequest } from '../api/apiClient';

const SERVICE_WORKER_URL = '/sw.js';
const VAPID_PUBLIC_KEY_BYTES = 65;
const UNCOMPRESSED_POINT_PREFIX = 4;

export type PushStatus = 'unsupported' | 'unavailable' | 'denied' | 'off' | 'on';

export function isPushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export async function readPushStatus(): Promise<PushStatus> {
  if (!isPushSupported()) {
    return 'unsupported';
  }
  if (Notification.permission === 'denied') {
    return 'denied';
  }
  if (!(await fetchServerKey())) {
    return 'unavailable';
  }
  return (await findSubscription()) ? 'on' : 'off';
}

export async function enablePush(): Promise<PushStatus> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return permission === 'denied' ? 'denied' : 'off';
  }

  const serverKey = await fetchServerKey();
  if (!serverKey) {
    return 'unavailable';
  }

  await navigator.serviceWorker.register(SERVICE_WORKER_URL);
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: serverKey,
  });
  const { endpoint, keys } = subscription.toJSON();

  await apiRequest<void>('/push/subscribe', {
    method: 'POST',
    body: { endpoint, keys: { p256dh: keys?.p256dh, auth: keys?.auth } },
  });
  return 'on';
}

export async function disablePush(): Promise<PushStatus> {
  const subscription = await findSubscription();
  if (subscription) {
    const endpoint = encodeURIComponent(subscription.endpoint);
    await apiRequest<void>(`/push/subscribe?endpoint=${endpoint}`, { method: 'DELETE' });
    await subscription.unsubscribe();
  }
  return 'off';
}

export async function forgetPushOnThisDevice() {
  if (!isPushSupported()) {
    return;
  }
  try {
    await disablePush();
  } catch {
    return;
  }
}

async function findSubscription() {
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

async function fetchServerKey() {
  try {
    const key = decodeBase64Url(await apiRequest<string>('/push/public-key'));
    const isValidKey =
      key.length === VAPID_PUBLIC_KEY_BYTES && key[0] === UNCOMPRESSED_POINT_PREFIX;
    return isValidKey ? key : null;
  } catch {
    return null;
  }
}

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}
