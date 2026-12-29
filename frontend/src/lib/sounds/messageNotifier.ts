import { playDing } from './brandSounds';
import { isSoundEnabled } from './soundSettings';

const DING_COOLDOWN_MS = 500;

let lastDingAt = Number.NEGATIVE_INFINITY;

export function announceFirstUnread(now = performance.now()) {
  if (now - lastDingAt < DING_COOLDOWN_MS) {
    return;
  }
  lastDingAt = now;
  if (isSoundEnabled()) {
    playDing();
  }
}
