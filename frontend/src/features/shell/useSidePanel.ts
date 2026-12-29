import { useState } from 'react';
import { storage } from '../../lib/storage';

const STORAGE_KEY = 'bingo.sidePanel';

export function useSidePanel() {
  const [isOpen, setIsOpen] = useState(() => storage.read(STORAGE_KEY) !== 'off');

  function toggle() {
    const nextIsOpen = !isOpen;
    setIsOpen(nextIsOpen);
    storage.write(STORAGE_KEY, nextIsOpen ? 'on' : 'off');
  }

  return { isOpen, toggle };
}
