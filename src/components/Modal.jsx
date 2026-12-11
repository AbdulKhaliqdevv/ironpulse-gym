import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** Accessible dialog: focus moves in, Tab is trapped, Escape and backdrop close it, focus returns on close. */
export default function Modal({ open, onClose, title, children, wide = false }) {
  const box = useRef(null);
  const titleId = useId();
  // Parents pass a new onClose on every render. Keeping it in a ref stops the effect below
  // from re-running (and pulling focus back to the first field) on every keystroke.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    document.body.style.overflow = "hidden";
    const el = box.current;
    (el.querySelector("[data-autofocus]") || el.querySelector(FOCUSABLE))?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"modal-box" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-labelledby={titleId} ref={box}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
        <h3 id={titleId} className="modal-title">{title}</h3>
        {children}
      </div>
    </div>,
    document.body
  );
}
