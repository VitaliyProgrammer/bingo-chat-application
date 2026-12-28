import { useCallback, useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { storage } from '../../lib/storage';

export const LIST_WIDTH = { min: 260, max: 480, initial: 352 } as const;

const MAIN_MIN_WIDTH = 420;
const STORAGE_KEY = 'bingo.panes';

function readSavedWidth() {
  const saved = storage.read(STORAGE_KEY);
  if (saved === null) {
    return null;
  }

  try {
    const panes = JSON.parse(saved) as { list?: unknown };
    return typeof panes.list === 'number' ? panes.list : null;
  } catch {
    return null;
  }
}

function saveWidth(width: number) {
  storage.write(STORAGE_KEY, JSON.stringify({ list: width }));
}

export function useListWidth(bodyRef: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number | null>(readSavedWidth);

  const clamp = useCallback(
    (value: number) => {
      const bodyWidth = bodyRef.current?.getBoundingClientRect().width ?? Infinity;
      const widest = Math.min(LIST_WIDTH.max, bodyWidth - MAIN_MIN_WIDTH);
      return Math.round(Math.max(LIST_WIDTH.min, Math.min(widest, value)));
    },
    [bodyRef],
  );

  const currentWidth = useCallback(() => {
    if (width !== null) {
      return width;
    }

    const body = bodyRef.current;
    const fromStyles = body
      ? parseFloat(getComputedStyle(body).getPropertyValue('--list-width'))
      : NaN;
    return Number.isNaN(fromStyles) ? LIST_WIDTH.initial : fromStyles;
  }, [bodyRef, width]);

  const resize = useCallback((value: number) => setWidth(clamp(value)), [clamp]);

  const commit = useCallback(
    (value: number) => {
      const clamped = clamp(value);
      setWidth(clamped);
      saveWidth(clamped);
    },
    [clamp],
  );

  const reset = useCallback(() => commit(LIST_WIDTH.initial), [commit]);

  useEffect(() => {
    function keepRoomForChat() {
      setWidth((previous) => (previous === null ? null : clamp(previous)));
    }

    window.addEventListener('resize', keepRoomForChat);
    return () => window.removeEventListener('resize', keepRoomForChat);
  }, [clamp]);

  const style = width === null ? undefined : ({ '--list-width': `${width}px` } as CSSProperties);

  return { width: width ?? LIST_WIDTH.initial, style, currentWidth, resize, commit, reset };
}
