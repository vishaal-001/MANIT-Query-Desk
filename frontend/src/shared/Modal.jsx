import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function Modal({
  title,
  children,
  onClose,
  labelledBy,
  wide = false,
  compact = false,
}) {
  const dialogRef = useRef(null);
  const restoreFocusRef = useRef(document.activeElement);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    const restoreFocus = restoreFocusRef.current;
    document.body.style.overflow = "hidden";
    dialog.querySelector(".mqd-modal-body")?.scrollTo(0, 0);
    const focusable = () =>
      [
        ...dialog.querySelectorAll(
          "button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])",
        ),
      ].filter((element) => !element.disabled);
    const initialFocus = focusable()[0] || dialog;
    initialFocus.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") return onClose();
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      restoreFocus?.focus?.();
    };
  }, [onClose]);

  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };
  const panelClass =
    "mqd-modal" +
    (wide ? " mqd-modal--wide" : "") +
    (compact ? " mqd-modal--compact" : "");
  return createPortal(
    <div
      className="mqd-dialog-backdrop"
      role="presentation"
      onMouseDown={closeOnBackdrop}
    >
      <section
        ref={dialogRef}
        className={panelClass}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex="-1"
      >
        <header className="mqd-modal-header">
          <h2 id={labelledBy}>{title}</h2>
          <button
            type="button"
            className="mqd-close-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ×
          </button>
        </header>
        <div className="mqd-modal-body">{children}</div>
      </section>
    </div>,
    document.body,
  );
}
