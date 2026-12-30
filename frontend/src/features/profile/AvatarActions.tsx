import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type ChangeEvent } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';
import type { CurrentUser } from '../auth/authApi';
import { useAuth } from '../auth/useAuth';
import { AVATAR_MAX_BYTES, AVATAR_TYPES, deleteAvatar, uploadAvatar } from './avatarApi';
import { toSquareAvatar } from './squareImage';

export function AvatarActions({ user }: { user: CurrentUser }) {
  const { t } = useI18n();
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function applyAvatar(avatarUrl: string | null) {
    updateUser({ avatarUrl });
    void queryClient.invalidateQueries();
  }

  const upload = useMutation({
    mutationFn: async (file: File) => uploadAvatar(await toSquareAvatar(file)),
    onSuccess: applyAvatar,
    onError: () => setError(t.profile.uploadFailed),
  });

  const remove = useMutation({
    mutationFn: deleteAvatar,
    onSuccess: () => applyAvatar(null),
    onError: () => setError(t.profile.removeFailed),
  });

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    if (!AVATAR_TYPES.includes(file.type)) {
      setError(t.profile.wrongType);
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setError(t.profile.tooLarge);
      return;
    }
    setError(null);
    upload.mutate(file);
  }

  const isBusy = upload.isPending || remove.isPending;

  return (
    <div className="grid gap-2">
      {user.demo ? (
        <p className="m-0 text-small text-muted">{t.profile.demoHint}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-label={t.profile.choosePhoto}
            onChange={chooseFile}
          />
          <button
            type="button"
            className="settings-action"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
          >
            {upload.isPending
              ? t.profile.uploading
              : user.avatarUrl
                ? t.profile.changePhoto
                : t.profile.addPhoto}
          </button>
          {user.avatarUrl && (
            <button
              type="button"
              className="settings-action"
              data-tone="danger"
              disabled={isBusy}
              onClick={() => {
                setError(null);
                remove.mutate();
              }}
            >
              {t.profile.removePhoto}
            </button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="m-0 text-error font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
