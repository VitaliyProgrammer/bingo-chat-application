import { useState } from 'react';
import { uploadUrl } from '../../lib/api/uploads';
import { initials } from '../../lib/names';
import type { CurrentUser } from '../auth/authApi';

interface ProfileAvatarProps {
  user: CurrentUser;
  showsOnline?: boolean;
}

export function ProfileAvatar({ user, showsOnline = false }: ProfileAvatarProps) {
  const imageSrc = uploadUrl(user.avatarUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showsImage = imageSrc !== null && imageSrc !== failedSrc;

  return (
    <span className="profile-avatar">
      {showsImage ? (
        <img
          src={imageSrc}
          alt=""
          className="size-full rounded-full bg-base object-cover"
          onError={() => setFailedSrc(imageSrc)}
        />
      ) : (
        <span className="grid size-full place-items-center rounded-full bg-base text-small font-bold text-ink">
          {initials(user)}
        </span>
      )}
      {showsOnline && <span className="online-dot right-px bottom-px" />}
    </span>
  );
}
