import './ModalDialog.css';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';

interface ModalDialogProps {
  title: string;
  subtitle: string;
  className?: string;
  closesOnBackdrop?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function ModalDialog({
  title,
  subtitle,
  className = '',
  closesOnBackdrop = true,
  onClose,
  children,
}: ModalDialogProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) {
      return;
    }
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, []);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (closesOnBackdrop && event.target === event.currentTarget) {
      closeDialog();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-dialog-title"
      className={`modal-dialog glass ${className}`}
      onClose={onClose}
      onClick={closeOnBackdropClick}
    >
      <header className="modal-dialog-head">
        <div>
          <h2 id="modal-dialog-title" className="m-0 font-display text-heading font-semibold">
            {title}
          </h2>
          <p className="m-0 mt-1 text-label text-muted">{subtitle}</p>
        </div>
        <button
          type="button"
          aria-label={t.common.close}
          className="glass-chip grid size-10 shrink-0 place-items-center rounded-button text-ink"
          onClick={closeDialog}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      <div className="modal-dialog-body">{children}</div>
    </dialog>
  );
}
