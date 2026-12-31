export type AvatarColor = 'theme' | 'muted' | 'personal';

export type GradientStops = readonly [string, string];

const MUTED_STOPS: GradientStops = ['#6b7299', '#444a6c'];
const PERSONAL_STOPS: readonly GradientStops[] = [
  ['#12b89a', '#0b6e8c'],
  ['#ff9f43', '#d9480f'],
  ['#9b6bff', '#5a32c8'],
  ['#51cf66', '#2b8a3e'],
  ['#f06595', '#a61e4d'],
  ['#4dabf7', '#1864ab'],
  ['#f5a524', '#c2610c'],
  ['#cc5de8', '#862e9c'],
  ['#38d9a9', '#087f5b'],
  ['#ff6b6b', '#c2255c'],
  ['#3d7bff', '#2340b8'],
  ['#94c93a', '#4d7c0f'],
  ['#d4a373', '#8a5a2b'],
  ['#748ffc', '#364fc7'],
  ['#3bc9db', '#0b7285'],
  ['#8a8fb0', '#4b5070'],
];

export function avatarStops(color: AvatarColor, name: string, paletteIndex?: number) {
  if (color === 'muted') {
    return MUTED_STOPS;
  }
  if (color === 'personal') {
    const index = (paletteIndex ?? hashOf(name)) % PERSONAL_STOPS.length;
    return PERSONAL_STOPS[index] ?? null;
  }
  return null;
}

function hashOf(text: string) {
  return Array.from(text).reduce((sum, character) => sum + (character.codePointAt(0) ?? 0), 0);
}
