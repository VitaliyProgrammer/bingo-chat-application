import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useI18n } from '../../lib/i18n/useI18n';
import type { CurrentUser } from '../auth/authApi';
import { useAuth } from '../auth/useAuth';
import { AvatarFileInput } from './AvatarFileInput';
import { deleteAvatar, uploadAvatar } from './avatarApi';

export function AvatarActions({ user }: { user: CurrentUser }) {
  const { t } = useI18n();
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  function applyAvatar(avatarUrl: string | null) {
    updateUser({ avatarUrl });
    void queryClient.invalidateQueries();
  }

  const upload = useMutation({
    mutationFn: (image: Blob) => uploadAvatar(image),
    onSuccess: applyAvatar,
    onError: () => setError(t.profile.uploadFailed),
  });

  const remove = useMutation({
    mutationFn: deleteAvatar,
    onSuccess: () => applyAvatar(null),
    onError: () => setError(t.profile.removeFailed),
  });

  const isBusy = upload.isPending || remove.isPending;

  return (
    <div className="grid gap-2">
      {user.demo ? (
        <p className="m-0 text-small text-muted">{t.profile.demoHint}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <AvatarFileInput
            inputLabel={t.profile.choosePhoto}
            buttonLabel={
              upload.isPending
                ? t.profile.uploading
                : user.avatarUrl
                  ? t.profile.changePhoto
                  : t.profile.addPhoto
            }
            buttonClassName="settings-action"
            disabled={isBusy}
            onImage={(image) => upload.mutate(image)}
            onError={setError}
          />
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
