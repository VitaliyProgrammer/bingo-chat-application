const APP_ICON = '/favicon.png';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const message = readMessage(event);

  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      icon: APP_ICON,
      badge: APP_ICON,
      tag: message.chatId ? `chat-${message.chatId}` : undefined,
      renotify: Boolean(message.chatId),
      data: { chatId: message.chatId },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(openChat(event.notification.data?.chatId ?? null));
});

function readMessage(event) {
  const fallback = { title: 'BingoChat', body: '', chatId: null };
  if (!event.data) {
    return fallback;
  }
  try {
    return { ...fallback, ...event.data.json() };
  } catch {
    return { ...fallback, body: event.data.text() };
  }
}

async function openChat(chatId) {
  const appWindows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const appWindow = appWindows[0];

  if (appWindow) {
    appWindow.postMessage({ type: 'open-chat', chatId });
    return appWindow.focus();
  }
  return self.clients.openWindow(chatId ? `/?chat=${chatId}` : '/');
}
