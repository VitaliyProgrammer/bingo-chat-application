import './PhotoViewer.css';
import { useState, type ReactNode } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';
import { PhotoViewer } from './PhotoViewer';

interface PhotoButtonProps {
  imageUrl: string | null | undefined;
  name: string;
  children: ReactNode;
}

export function PhotoButton({ imageUrl, name, children }: PhotoButtonProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  if (!imageUrl) {
    return children;
  }

  return (
    <>
      <button
        type="button"
        className="photo-button"
        aria-label={t.photo.open(name)}
        onClick={() => setIsOpen(true)}
      >
        {children}
      </button>
      {isOpen && <PhotoViewer imageUrl={imageUrl} name={name} onClose={() => setIsOpen(false)} />}
    </>
  );
}
