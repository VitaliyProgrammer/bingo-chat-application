import { useEffect, type RefObject } from 'react';

export function useDismiss(
  popoverRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
  onDismiss: () => void,
) {
  useEffect(() => {
    function dismissOnOutsidePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (!popoverRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        onDismiss();
      }
    }
    function dismissOnOutsideScroll(event: Event) {
      if (!popoverRef.current?.contains(event.target as Node)) {
        onDismiss();
      }
    }

    document.addEventListener('pointerdown', dismissOnOutsidePointer);
    document.addEventListener('scroll', dismissOnOutsideScroll, true);
    window.addEventListener('resize', onDismiss);
    return () => {
      document.removeEventListener('pointerdown', dismissOnOutsidePointer);
      document.removeEventListener('scroll', dismissOnOutsideScroll, true);
      window.removeEventListener('resize', onDismiss);
    };
  }, [popoverRef, triggerRef, onDismiss]);
}
