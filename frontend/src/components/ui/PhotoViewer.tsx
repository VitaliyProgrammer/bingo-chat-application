import './PhotoViewer.css';
import { useEffect, useRef, type MouseEvent } from 'react';
import { uploadUrl } from '../../lib/api/uploads';
import { useI18n } from '../../lib/i18n/useI18n';

interface PhotoViewerProps {
  imageUrl: string;
  name: string;
  onClose: () => void;
}

export function PhotoViewer({ imageUrl, name, onClose }: PhotoViewerProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      dialogRef.current?.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t.photo.viewer}
      className="photo-viewer"
      onClose={onClose}
      onClick={closeOnBackdrop}
    >
      <figure className="photo-viewer-figure">
        <img src={uploadUrl(imageUrl) ?? undefined} alt={name} className="photo-viewer-image" />
        <figcaption className="photo-viewer-caption">{name}</figcaption>
      </figure>
      <button
        type="button"
        aria-label={t.common.close}
        className="photo-viewer-close"
        onClick={() => dialogRef.current?.close()}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </dialog>
  );
}
