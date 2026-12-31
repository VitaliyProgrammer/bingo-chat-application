import { isPushSupported } from './pushSubscription';

const APP_ICON = '/favicon.png';
const BODY_MAX_LENGTH = 120;

export interface BackgroundNotification {
  title: string;
  body: string;
  chatId: number;
  icon?: string;
}

export async function showWhileHidden({ title, body, chatId, icon }: BackgroundNotification) {
  if (document.visibilityState === 'visible' || !isPushSupported()) {
    return;
  }
  if (Notification.permission !== 'granted') {
    return;
  }
  const registration = await navigator.serviceWorker.getRegistration();
  const isSubscribed = Boolean(await registration?.pushManager.getSubscription());
  if (!registration || !isSubscribed) {
    return;
  }
  await registration.showNotification(title, {
    body: shorten(body),
    icon: icon ?? APP_ICON,
    badge: APP_ICON,
    tag: `chat-${chatId}`,
    data: { chatId },
  });
}

function shorten(text: string) {
  return text.length > BODY_MAX_LENGTH ? `${text.slice(0, BODY_MAX_LENGTH)}…` : text;
}
