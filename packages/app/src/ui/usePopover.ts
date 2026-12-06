/**
 * Open-and-shut state for a panel that hangs off a button.
 *
 * Shared by the header's menus and by the sliders that fold into dropdowns on
 * a short window. All of them have to shut on a click anywhere else and on
 * Escape, and all of them have to ignore clicks inside their own panel, which
 * is the part that is easy to get wrong twice.
 */

import { useEffect, useRef, useState, type RefObject } from 'react';

export interface Popover {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** Goes on the element holding both the button and the panel. */
  ref: RefObject<HTMLDivElement | null>;
}

export const usePopover = (): Popover => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent): void => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return { open, setOpen, toggle: () => setOpen((o) => !o), ref };
};
