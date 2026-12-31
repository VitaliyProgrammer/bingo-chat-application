import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIsRealtimeConnected, usePublish } from '../../lib/realtime/useRealtime';
import { usePresenceHeartbeat } from './usePresenceHeartbeat';

const publish = vi.fn();

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
}

function sentDestinations() {
  return publish.mock.calls.map(([destination]) => destination as string);
}

beforeEach(() => {
  vi.useFakeTimers();
  publish.mockClear();
  vi.mocked(usePublish).mockReturnValue(publish);
  vi.mocked(useIsRealtimeConnected).mockReturnValue(true);
  setVisibility('visible');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('usePresenceHeartbeat', () => {
  it('pings right away and every 20 seconds', () => {
    renderHook(() => usePresenceHeartbeat());
    vi.advanceTimersByTime(40_000);

    expect(sentDestinations()).toEqual([
      '/app/presence.ping',
      '/app/presence.ping',
      '/app/presence.ping',
    ]);
  });

  it('keeps pinging while the tab is hidden', () => {
    renderHook(() => usePresenceHeartbeat());
    setVisibility('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(20_000);

    expect(sentDestinations()).toEqual(['/app/presence.ping', '/app/presence.ping']);
  });

  it('reports last seen when the page is closed', () => {
    renderHook(() => usePresenceHeartbeat());
    window.dispatchEvent(new Event('pagehide'));

    expect(sentDestinations()).toEqual(['/app/presence.ping', '/app/presence.lastSeen']);
  });

  it('stays quiet while disconnected', () => {
    vi.mocked(useIsRealtimeConnected).mockReturnValue(false);
    renderHook(() => usePresenceHeartbeat());
    vi.advanceTimersByTime(40_000);

    expect(publish).not.toHaveBeenCalled();
  });
});
