"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/** Mount it to open it. Escape and the close button call `onClose`. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(36rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl bg-surface p-5 text-ink shadow-xl backdrop:bg-black/50 sm:p-6"
    >
      <header className="mb-4 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 place-items-center rounded-lg text-2xl leading-none text-muted hover:bg-sunken hover:text-ink"
        >
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
