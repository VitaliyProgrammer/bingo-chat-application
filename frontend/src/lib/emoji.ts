const EMOJI_CLUSTER =
  /(\p{Extended_Pictographic}(?:\p{Emoji_Modifier}|\uFE0F|\u200D\p{Extended_Pictographic})*)/u;

export interface TextPart {
  text: string;
  isEmoji: boolean;
}

export function splitEmoji(text: string): TextPart[] {
  return text
    .split(EMOJI_CLUSTER)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, isEmoji: EMOJI_CLUSTER.test(part) }));
}
