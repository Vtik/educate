import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';

export interface DragState {
  id: string;
  /** Offset of the dragged tile from where it started (apply as a CSS translate). */
  dx: number;
  dy: number;
}

/** On touch the tile is shown this many px above the finger so the finger does not hide it or the slot. */
const TOUCH_LIFT = 56;

/**
 * Minimal drag & drop on Pointer Events (touch + mouse; HTML5 DnD does not work on touch).
 * - Put `onPointerDown={(e) => begin(e, id)}` on a draggable, with CSS `touch-action: none`.
 * - Mark drop targets with `data-drop="<targetId>"`.
 * - Style the dragged item with `pointer-events: none` so the drop target underneath is found.
 * `onDrop` gets the target id, or null when released over no target.
 * Only the pointer that started the drag is followed, so a second finger or a palm is ignored.
 */
export function useDragDrop(onDrop: (id: string, targetId: string | null) => void) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const origin = useRef({ x: 0, y: 0, pointerId: 0, lift: 0 });
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;
  const active = drag?.id;

  useEffect(() => {
    if (!active) return;
    const { x, y, pointerId, lift } = origin.current;
    const move = (e: PointerEvent) => {
      if (e.pointerId === pointerId) setDrag({ id: active, dx: e.clientX - x, dy: e.clientY - y - lift });
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const target = document.elementFromPoint(e.clientX, e.clientY - lift)?.closest<HTMLElement>('[data-drop]');
      setDrag(null);
      onDropRef.current(active, target?.dataset.drop ?? null);
    };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId === pointerId) setDrag(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [active]);

  const begin = (e: ReactPointerEvent, id: string) => {
    if (active) return; // already dragging with another finger
    const lift = e.pointerType === 'mouse' ? 0 : TOUCH_LIFT;
    origin.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId, lift };
    setDrag({ id, dx: 0, dy: -lift });
  };

  return { drag, begin };
}
