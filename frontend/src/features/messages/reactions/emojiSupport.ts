const CANVAS_SIZE = 32;
const COLOR_DIFFERENCE = 24;
const MAX_WIDTH_RATIO = 1.5;
const EMOJI_FONT = `${CANVAS_SIZE}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
const REFERENCE_EMOJI = '😀';

const VERSION_SAMPLES: ReadonlyArray<[version: number, emoji: string]> = [
  [16, '🫩'],
  [15.1, '🙂‍↔️'],
  [15, '🫨'],
  [14, '🫠'],
  [13.1, '😮‍💨'],
  [13, '🥲'],
  [12.1, '🧑‍🦰'],
  [12, '🥱'],
];

const OLDEST_CHECKED_VERSION = 11;

let supportedVersion: number | null = null;

export function newestSupportedEmojiVersion() {
  supportedVersion ??= detectNewestVersion();
  return supportedVersion;
}

function detectNewestVersion() {
  const context = createContext();
  if (!context) {
    return Number.POSITIVE_INFINITY;
  }
  const referenceWidth = context.measureText(REFERENCE_EMOJI).width;
  const sample = VERSION_SAMPLES.find(([, emoji]) =>
    isDrawnInColor(context, emoji, referenceWidth),
  );
  return sample ? sample[0] : OLDEST_CHECKED_VERSION;
}

function createContext() {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_SIZE * 2;
    canvas.height = CANVAS_SIZE;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      return null;
    }
    context.font = EMOJI_FONT;
    context.textBaseline = 'top';
    context.fillStyle = '#000';
    return context;
  } catch {
    return null;
  }
}

function isDrawnInColor(context: CanvasRenderingContext2D, emoji: string, referenceWidth: number) {
  if (context.measureText(emoji).width > referenceWidth * MAX_WIDTH_RATIO) {
    return false;
  }
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.fillText(emoji, 0, 0);
  const { data } = context.getImageData(0, 0, context.canvas.width, context.canvas.height);

  for (let index = 0; index < data.length; index += 4) {
    const isVisible = (data[index + 3] ?? 0) > 0;
    const red = data[index] ?? 0;
    const green = data[index + 1] ?? 0;
    const blue = data[index + 2] ?? 0;
    const isColored =
      Math.abs(red - green) > COLOR_DIFFERENCE || Math.abs(green - blue) > COLOR_DIFFERENCE;
    if (isVisible && isColored) {
      return true;
    }
  }
  return false;
}
