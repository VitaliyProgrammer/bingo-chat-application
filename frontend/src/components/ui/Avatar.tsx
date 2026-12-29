import './Avatar.css';
import { useState, type CSSProperties } from 'react';
import { uploadUrl } from '../../lib/api/uploads';
import { initialsOf } from '../../lib/names';

export type AvatarColor = 'theme' | 'muted' | 'personal';

const THEME_GRADIENT = 'linear-gradient(135deg, var(--fill-start), var(--fill-end))';
const MUTED_GRADIENT = 'linear-gradient(135deg, #6b7299, #444a6c)';
const PERSONAL_GRADIENTS = [
  'linear-gradient(135deg, #12b89a, #0b6e8c)',
  'linear-gradient(135deg, #ff9f43, #d9480f)',
  'linear-gradient(135deg, #9b6bff, #5a32c8)',
  'linear-gradient(135deg, #51cf66, #2b8a3e)',
  'linear-gradient(135deg, #f06595, #a61e4d)',
  'linear-gradient(135deg, #4dabf7, #1864ab)',
  'linear-gradient(135deg, #f5a524, #c2610c)',
  'linear-gradient(135deg, #cc5de8, #862e9c)',
  'linear-gradient(135deg, #38d9a9, #087f5b)',
  'linear-gradient(135deg, #ff6b6b, #c2255c)',
  'linear-gradient(135deg, #3d7bff, #2340b8)',
  'linear-gradient(135deg, #94c93a, #4d7c0f)',
  'linear-gradient(135deg, #d4a373, #8a5a2b)',
  'linear-gradient(135deg, #748ffc, #364fc7)',
  'linear-gradient(135deg, #3bc9db, #0b7285)',
  'linear-gradient(135deg, #8a8fb0, #4b5070)',
];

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
    background: showsImage ? THEME_GRADIENT : gradientFor(color, paletteIndex ?? hashOf(name)),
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

function gradientFor(color: AvatarColor, paletteIndex: number) {
  if (color === 'muted') {
    return MUTED_GRADIENT;
  }
  if (color === 'personal') {
    return PERSONAL_GRADIENTS[paletteIndex % PERSONAL_GRADIENTS.length] ?? THEME_GRADIENT;
  }
  return THEME_GRADIENT;
}

function hashOf(text: string) {
  return Array.from(text).reduce((sum, character) => sum + (character.codePointAt(0) ?? 0), 0);
}
