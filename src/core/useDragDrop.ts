import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';

export interface DragState {
  id: string;
  /** Offset of the pointer from where the drag started (apply as a CSS translate). */
  dx: number;
  dy: number;
}

/**
 * Minimal drag & drop on Pointer Events (touch + mouse; HTML5 DnD does not work on touch).
 * - Put `onPointerDown={(e) => begin(e, id)}` on a draggable, with CSS `touch-action: none`.
 * - Mark drop targets with `data-drop="<targetId>"`.
 * - Style the dragged item with `pointer-events: none` so the drop target underneath is found.
 * `onDrop` gets the target id, or null when released over no target.
 */
export function useDragDrop(onDrop: (id: string, targetId: string | null) => void) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;
  const active = drag?.id;

  useEffect(() => {
    if (!active) return;
    const move = (e: PointerEvent) =>
      setDrag({ id: active, dx: e.clientX - origin.current.x, dy: e.clientY - origin.current.y });
    const up = (e: PointerEvent) => {
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-drop]');
      setDrag(null);
      onDropRef.current(active, target?.dataset.drop ?? null);
    };
    const cancel = () => setDrag(null);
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
    origin.current = { x: e.clientX, y: e.clientY };
    setDrag({ id, dx: 0, dy: 0 });
  };

  return { drag, begin };
}
