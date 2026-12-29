import './Avatar.css';
import { useState, type CSSProperties } from 'react';
import { uploadUrl } from '../../lib/api/uploads';
import { initialsOf } from '../../lib/names';

export type AvatarColor = 'theme' | 'muted' | 'personal';

const THEME_GRADIENT = 'linear-gradient(135deg, var(--fill-start), var(--fill-end))';
const MUTED_GRADIENT = 'linear-gradient(135deg, #3a3f5c, #1d2033)';
const PERSONAL_GRADIENTS = [
  'linear-gradient(135deg, #12b89a, #0b6e8c)',
  'linear-gradient(135deg, #f5a524, #c2610c)',
  'linear-gradient(135deg, #3d7bff, #2340b8)',
  'linear-gradient(135deg, #8a8fb0, #4b5070)',
  'linear-gradient(135deg, #e0557f, #a3155c)',
  'linear-gradient(135deg, #9b6bff, #5a32c8)',
];

const SQUARE_RADIUS_RATIO = 0.35;
const INITIALS_SIZE_RATIO = 0.31;

interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  shape?: 'round' | 'square';
  color?: AvatarColor;
  isOnline?: boolean;
  size?: number;
}

export function Avatar({
  name,
  imageUrl,
  shape = 'round',
  color = 'theme',
  isOnline = false,
  size = 48,
}: AvatarProps) {
  const imageSrc = uploadUrl(imageUrl);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showsImage = imageSrc !== null && imageSrc !== failedSrc;

  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: shape === 'round' ? '50%' : size * SQUARE_RADIUS_RATIO,
    background: showsImage ? THEME_GRADIENT : gradientFor(color, name),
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

function gradientFor(color: AvatarColor, name: string) {
  if (color === 'muted') {
    return MUTED_GRADIENT;
  }
  if (color === 'personal') {
    return PERSONAL_GRADIENTS[hashOf(name) % PERSONAL_GRADIENTS.length] ?? THEME_GRADIENT;
  }
  return THEME_GRADIENT;
}

function hashOf(text: string) {
  return Array.from(text).reduce((sum, character) => sum + (character.codePointAt(0) ?? 0), 0);
}
