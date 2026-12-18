import type { PointerEvent, ReactNode } from 'react';
import type { DragState } from '../useDragDrop';

interface TileProps {
  id: string;
  drag: DragState | null;
  begin: (e: PointerEvent, id: string) => void;
  children: ReactNode;
}

/** A draggable tile for useDragDrop. */
export function Tile({ id, drag, begin, children }: TileProps) {
  const dragging = drag?.id === id;
  return (
    <div
      className={`tile ${dragging ? 'dragging' : ''}`}
      style={dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.1)` } : undefined}
      onPointerDown={(e) => begin(e, id)}
    >
      {children}
    </div>
  );
}
