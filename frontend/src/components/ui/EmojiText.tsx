import { splitEmoji } from '../../lib/emoji';

interface EmojiTextProps {
  text: string;
  emojiClassName: string;
}

export function EmojiText({ text, emojiClassName }: EmojiTextProps) {
  return splitEmoji(text).map((part, index) =>
    part.isEmoji ? (
      <span key={index} className={emojiClassName}>
        {part.text}
      </span>
    ) : (
      part.text
    ),
  );
}
