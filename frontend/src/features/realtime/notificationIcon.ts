import { avatarStops, type AvatarColor } from '../../components/ui/avatarPalette';
import { uploadUrl } from '../../lib/api/uploads';
import { initialsOf } from '../../lib/names';

const ICON_SIZE = 192;
const INITIALS_SIZE_RATIO = 0.36;
const FALLBACK_FILL: readonly [string, string] = ['#b18cff', '#6d4aff'];

export interface IconSource {
  name: string;
  imageUrl: string | null;
  color: AvatarColor;
}

export async function notificationIcon({ name, imageUrl, color }: IconSource) {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const context = canvas.getContext('2d');
  if (!context) {
    return undefined;
  }
  context.beginPath();
  context.arc(ICON_SIZE / 2, ICON_SIZE / 2, ICON_SIZE / 2, 0, Math.PI * 2);
  context.clip();

  const photo = await loadPhoto(uploadUrl(imageUrl));
  if (photo) {
    drawCovered(context, photo);
  } else {
    drawInitials(context, name, avatarStops(color, name) ?? themeStops());
  }
  return canvas.toDataURL('image/png');
}

function loadPhoto(src: string | null) {
  if (!src) {
    return Promise.resolve(null);
  }
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawCovered(context: CanvasRenderingContext2D, image: HTMLImageElement) {
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const left = (image.naturalWidth - side) / 2;
  const top = (image.naturalHeight - side) / 2;
  context.drawImage(image, left, top, side, side, 0, 0, ICON_SIZE, ICON_SIZE);
}

function drawInitials(
  context: CanvasRenderingContext2D,
  name: string,
  [start, end]: readonly [string, string],
) {
  const gradient = context.createLinearGradient(0, 0, ICON_SIZE, ICON_SIZE);
  gradient.addColorStop(0, start);
  gradient.addColorStop(1, end);
  context.fillStyle = gradient;
  context.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
  context.fillStyle = '#ffffff';
  context.font = `700 ${ICON_SIZE * INITIALS_SIZE_RATIO}px Onest, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(initialsOf(name) ?? '', ICON_SIZE / 2, ICON_SIZE / 2);
}

function themeStops(): readonly [string, string] {
  const styles = getComputedStyle(document.documentElement);
  const start = styles.getPropertyValue('--fill-start').trim();
  const end = styles.getPropertyValue('--fill-end').trim();
  return start && end ? [start, end] : FALLBACK_FILL;
}
