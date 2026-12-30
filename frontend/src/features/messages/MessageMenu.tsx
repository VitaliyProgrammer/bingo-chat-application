import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useDismiss } from './useDismiss';
import { usePopoverPosition } from './usePopoverPosition';
import { useI18n } from '../../lib/i18n/useI18n';

export interface MessageMenuItem {
  label: string;
  isDanger?: boolean;
  onSelect: () => void;
}

interface MessageMenuProps {
  anchorRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  alignEnd: boolean;
  items: MessageMenuItem[];
  onClose: () => void;
}

export function MessageMenu({ anchorRef, triggerRef, alignEnd, items, onClose }: MessageMenuProps) {
  const { t } = useI18n();
  const menuRef = useRef<HTMLDivElement>(null);
  const position = usePopoverPosition(anchorRef, menuRef, alignEnd, String(items.length));
  useDismiss(menuRef, triggerRef, onClose);

  useEffect(() => {
    menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus({
      preventScroll: true,
    });
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      onClose();
      triggerRef.current?.focus({ preventScroll: true });
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const options = [
      ...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
    ];
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    options[(index + step + options.length) % options.length]?.focus();
  }

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={t.messages.actionsMenu}
      className="message-menu"
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          className="message-menu-item"
          data-danger={item.isDanger ?? false}
          onClick={() => {
            onClose();
            item.onSelect();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>,
    document.body,
  );
}
