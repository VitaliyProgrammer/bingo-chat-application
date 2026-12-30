import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { Area } from 'react-easy-crop';
import { useI18n } from '../../lib/i18n/useI18n';
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from './avatarApi';
import { AvatarCropDialog } from './AvatarCropDialog';
import { cropToAvatar } from './cropImage';

interface AvatarFileInputProps {
  inputLabel: string;
  buttonLabel: string;
  buttonClassName: string;
  disabled?: boolean;
  onImage: (image: Blob) => void;
  onError: (message: string | null) => void;
}

interface ChosenPhoto {
  file: File;
  previewUrl: string;
}

export function AvatarFileInput({
  inputLabel,
  buttonLabel,
  buttonClassName,
  disabled = false,
  onImage,
  onError,
}: AvatarFileInputProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<ChosenPhoto | null>(null);

  useEffect(() => {
    if (!chosen) {
      return;
    }
    return () => URL.revokeObjectURL(chosen.previewUrl);
  }, [chosen]);

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    if (!AVATAR_TYPES.includes(file.type)) {
      onError(t.profile.wrongType);
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      onError(t.profile.tooLarge);
      return;
    }
    onError(null);
    setChosen({ file, previewUrl: URL.createObjectURL(file) });
  }

  async function save(area: Area) {
    if (!chosen) {
      return;
    }
    const image = await cropToAvatar(chosen.file, area);
    setChosen(null);
    onImage(image);
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={AVATAR_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-label={inputLabel}
        onChange={choose}
      />
      <button
        type="button"
        className={buttonClassName}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {buttonLabel}
      </button>
      {chosen && (
        <AvatarCropDialog
          imageUrl={chosen.previewUrl}
          onSave={save}
          onCancel={() => setChosen(null)}
        />
      )}
    </>
  );
}
