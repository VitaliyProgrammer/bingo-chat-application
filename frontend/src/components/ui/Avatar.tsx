import './Avatar.css';
import { useState, type CSSProperties } from 'react';
import { uploadUrl } from '../../lib/api/uploads';
import { initialsOf } from '../../lib/names';
import { avatarStops, type AvatarColor } from './avatarPalette';

export type { AvatarColor } from './avatarPalette';

const THEME_GRADIENT = 'linear-gradient(135deg, var(--fill-start), var(--fill-end))';

const SQUARE_RADIUS_RATIO = 0.35;
const INITIALS_SIZE_RATIO = 0.35;

interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  shape?: 'round' | 'square';
  color?: AvatarColor;
  isOnline?: boolean;
  size?: number;
  paletteIndex?: number;
}

export function Avatar({
  name,
  imageUrl,
  shape = 'round',
  color = 'theme',
  isOnline = false,
  size = 48,
  paletteIndex,
}: AvatarProps) {
  const imageSrc = uploadUrl(imageUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showsImage = imageSrc !== null && imageSrc !== failedSrc;

  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: shape === 'round' ? '50%' : size * SQUARE_RADIUS_RATIO,
    background: showsImage ? THEME_GRADIENT : gradientFor(color, name, paletteIndex),
    fontSize: size * INITIALS_SIZE_RATIO,
  };

  return (
    <span className="avatar" style={style} aria-hidden="true">
      {showsImage ? (
        <img
          src={imageSrc}
          alt=""
          className="avatar-image"
          onError={() => setFailedSrc(imageSrc)}
        />
      ) : (
        initialsOf(name)
      )}
      {isOnline && <span className="avatar-online" />}
    </span>
  );
}

function gradientFor(color: AvatarColor, name: string, paletteIndex?: number) {
  const stops = avatarStops(color, name, paletteIndex);
  return stops ? `linear-gradient(135deg, ${stops[0]}, ${stops[1]})` : THEME_GRADIENT;
}
