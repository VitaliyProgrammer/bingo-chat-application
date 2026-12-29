import { beforeEach, describe, expect, it, vi } from 'vitest';
import { playDing } from './brandSounds';
import { announceFirstUnread } from './messageNotifier';

vi.mock('./brandSounds', () => ({ playDing: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(playDing).mockClear();
});

describe('announceFirstUnread', () => {
  it('plays one ding for messages that arrive together', () => {
    announceFirstUnread(10_000);
    announceFirstUnread(10_200);
    announceFirstUnread(10_700);

    expect(playDing).toHaveBeenCalledTimes(2);
  });

  it('stays silent when sounds are off', () => {
    localStorage.setItem('bingo.sounds', 'off');

    announceFirstUnread(20_000);

    expect(playDing).not.toHaveBeenCalled();
  });
});
