import { storage } from '../storage';

const SOUND_SETTING_KEY = 'bingo.sounds';
const SOUNDS_OFF = 'off';

export function isSoundEnabled() {
  return storage.read(SOUND_SETTING_KEY) !== SOUNDS_OFF;
}
