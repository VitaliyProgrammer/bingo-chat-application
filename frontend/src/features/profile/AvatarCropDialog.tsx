import './AvatarCrop.css';
import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { useI18n } from '../../lib/i18n/useI18n';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.01;

interface AvatarCropDialogProps {
  imageUrl: string;
  onSave: (area: Area) => Promise<void>;
  onCancel: () => void;
}

export function AvatarCropDialog({ imageUrl, onSave, onCancel }: AvatarCropDialogProps) {
  const { t } = useI18n();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [area, setArea] = useState<Area | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    if (!area) {
      return;
    }
    setIsSaving(true);
    try {
      await onSave(area);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <ModalDialog
      title={t.photo.cropTitle}
      subtitle={t.photo.cropSubtitle}
      className="avatar-crop-dialog"
      closesOnBackdrop={false}
      onClose={onCancel}
    >
      <div className="avatar-crop-area">
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          minZoom={MIN_ZOOM}
          maxZoom={MAX_ZOOM}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>
      <label className="avatar-crop-zoom">
        <span>{t.photo.zoom}</span>
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={zoom}
          data-autofocus
          onChange={(event) => setZoom(Number(event.target.value))}
        />
      </label>
      <div className="avatar-crop-actions">
        <button type="button" className="settings-action" onClick={onCancel}>
          {t.common.cancel}
        </button>
        <button
          type="button"
          className="brand-button avatar-crop-save"
          disabled={!area || isSaving}
          onClick={() => void save()}
        >
          {isSaving ? t.photo.saving : t.photo.save}
        </button>
      </div>
    </ModalDialog>
  );
}
