import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Accessible native <dialog> modal with top-layer focus containment, Esc support, and light-dismiss fallback
export default function ModalDialog({ open, onClose, title, titleId, maxWidth = "max-w-lg", children }) {
  const dialogRef = useRef(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose?.();
    };

    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const handlePointerDown = (e) => {
      pressedOutsideRef.current = isOutside(e);
    };
    const handlePointerUp = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      className={`${maxWidth} w-[calc(100%-2rem)] rounded-2xl border border-zinc-200 bg-white p-0 text-[#09090B] shadow-2xl dark:border-white/[0.08] dark:bg-[#121215] dark:text-[#FAFAFA]`}
    >
      {open && (
        <div className="flex flex-col">
          <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-white/[0.08]">
            <h1 id={titleId} className="font-display text-lg font-bold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              {title}
            </h1>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close modal"
              className="rounded-xl p-1.5 text-[#52525B] transition hover:bg-zinc-100 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-white/[0.08] dark:hover:text-[#FAFAFA]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="p-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}
