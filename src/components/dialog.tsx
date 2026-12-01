"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { X } from "lucide-react";

export function Dialog({ open, onClose, titleId, label, className = "", returnFocusRef, children }: {
  open: boolean; onClose: () => void; titleId: string; label: string; className?: string;
  returnFocusRef?: RefObject<HTMLElement | null>; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) {
      dialog.close();
      returnFocusRef?.current?.focus();
    }
  }, [open, returnFocusRef]);

  return (
    <dialog ref={ref} className={`lab-dialog ${className}`} aria-labelledby={titleId} onCancel={event => {
      event.preventDefault();
      onClose();
    }}>
      <button className="icon-button dialog-close" onClick={onClose} aria-label={`${label}を閉じる`} autoFocus><X size={20} /></button>
      {children}
    </dialog>
  );
}
