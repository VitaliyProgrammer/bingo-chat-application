import { useCallback, useEffect, useRef, useState } from 'react';

export function useAppMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const currentItemRef = useRef<HTMLButtonElement>(null);

  const open = useCallback(() => setIsOpen(true), []);

  const close = useCallback((returnFocus: boolean) => {
    setIsOpen(false);
    if (returnFocus) {
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    currentItemRef.current?.focus({ preventScroll: true });

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close(true);
      }
    }

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, close]);

  return { isOpen, open, close, toggleRef, currentItemRef };
}
