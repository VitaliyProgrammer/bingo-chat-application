import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '../api/apiClient';
import { readPushStatus } from './pushSubscription';

vi.mock('../api/apiClient', () => ({ apiRequest: vi.fn() }));

const VALID_KEY =
  'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U';

function stubBrowser(permission: NotificationPermission, subscription: object | null) {
  vi.stubGlobal('Notification', { permission });
  vi.stubGlobal('PushManager', class {});
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      getRegistration: vi.fn().mockResolvedValue({
        pushManager: { getSubscription: vi.fn().mockResolvedValue(subscription) },
      }),
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('readPushStatus', () => {
  it('is unsupported without service workers', async () => {
    expect(await readPushStatus()).toBe('unsupported');
  });

  it('respects a blocked permission', async () => {
    stubBrowser('denied', null);

    expect(await readPushStatus()).toBe('denied');
  });

  it('is unavailable when the server has no real key', async () => {
    stubBrowser('default', null);
    vi.mocked(apiRequest).mockResolvedValue('generate-your-own-key');

    expect(await readPushStatus()).toBe('unavailable');
  });

  it('is on when this device is subscribed', async () => {
    stubBrowser('granted', { endpoint: 'https://push.example/1' });
    vi.mocked(apiRequest).mockResolvedValue(VALID_KEY);

    expect(await readPushStatus()).toBe('on');
  });
});
