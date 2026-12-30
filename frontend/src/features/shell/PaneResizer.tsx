import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';

const KEYBOARD_STEP = 16;

interface PaneResizerProps {
  label: string;
  min: number;
  max: number;
  value: number;
  getStartWidth: () => number;
  onResize: (width: number) => void;
  onResizeEnd: (width: number) => void;
  onReset: () => void;
}

interface Drag {
  startX: number;
  startWidth: number;
}

export function PaneResizer({
  label,
  min,
  max,
  value,
  getStartWidth,
  onResize,
  onResizeEnd,
  onReset,
}: PaneResizerProps) {
  const { t } = useI18n();
  const dragRef = useRef<Drag | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function widthAt(drag: Drag, clientX: number) {
    return drag.startWidth + clientX - drag.startX;
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startWidth: getStartWidth() };
    setIsDragging(true);
  }

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag) {
      onResize(widthAt(drag, event.clientX));
    }
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }

    onResizeEnd(widthAt(drag, event.clientX));
    dragRef.current = null;
    setIsDragging(false);
  }

  function resizeWithArrows(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }

    event.preventDefault();
    const step = event.key === 'ArrowRight' ? KEYBOARD_STEP : -KEYBOARD_STEP;
    onResizeEnd(getStartWidth() + step);
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      title={t.shell.resizerHint}
      data-dragging={isDragging}
      className="pane-resizer"
      onPointerDown={startDrag}
      onPointerMove={followPointer}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onDoubleClick={onReset}
      onKeyDown={resizeWithArrows}
    />
  );
}
