import { useLayoutEffect, useState, type RefObject } from 'react';

const VIEWPORT_MARGIN = 10;

export type PopoverSide = 'top' | 'bottom';

interface PopoverPosition {
  top: number;
  left: number;
  side: PopoverSide;
}

export function usePopoverPosition(
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
  alignEnd: boolean,
  layoutKey: string,
) {
  const [position, setPosition] = useState<PopoverPosition | null>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current?.getBoundingClientRect();
    const popover = popoverRef.current;
    if (!anchor || !popover) {
      return;
    }
    const { offsetWidth: width, offsetHeight: height } = popover;
    const spaceAbove = anchor.top - VIEWPORT_MARGIN;
    const spaceBelow = window.innerHeight - anchor.bottom - VIEWPORT_MARGIN;
    const side: PopoverSide =
      spaceAbove >= height + VIEWPORT_MARGIN || spaceAbove >= spaceBelow ? 'top' : 'bottom';

    const preferredTop =
      side === 'top'
        ? anchor.top - height - VIEWPORT_MARGIN
        : Math.min(anchor.bottom + VIEWPORT_MARGIN, window.innerHeight - height - VIEWPORT_MARGIN);
    const preferredLeft = alignEnd ? anchor.right - width : anchor.left;
    const maxLeft = window.innerWidth - width - VIEWPORT_MARGIN;

    setPosition({
      top: Math.max(VIEWPORT_MARGIN, preferredTop),
      left: Math.max(VIEWPORT_MARGIN, Math.min(preferredLeft, maxLeft)),
      side,
    });
  }, [anchorRef, popoverRef, alignEnd, layoutKey]);

  return position;
}
