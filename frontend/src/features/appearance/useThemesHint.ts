import { useCallback, useState } from 'react';
import { storage } from '../../lib/storage';

export const THEMES_HINT_STORAGE_KEY = 'bingo.themesHintSeen';

export function useThemesHint() {
  const [isVisible, setIsVisible] = useState(() => storage.read(THEMES_HINT_STORAGE_KEY) === null);

  const dismiss = useCallback(() => {
    setIsVisible(false);
    storage.write(THEMES_HINT_STORAGE_KEY, '1');
  }, []);

  return { isVisible, dismiss };
}
