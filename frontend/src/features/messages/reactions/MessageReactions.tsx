import type { Reaction } from '../messagesApi';

interface MessageReactionsProps {
  reactions: Reaction[];
  currentUserId: number;
  onToggle: (emoji: string) => void;
}

export function MessageReactions({ reactions, currentUserId, onToggle }: MessageReactionsProps) {
  if (reactions.length === 0) {
    return null;
  }

  return (
    <div className="message-reactions">
      {reactions.map((reaction) => {
        const isMine = reaction.userIds.includes(currentUserId);
        return (
          <button
            key={reaction.emoji}
            type="button"
            className="reaction-chip"
            data-mine={isMine}
            aria-pressed={isMine}
            aria-label={`${reaction.emoji} ${reaction.count}`}
            onClick={() => onToggle(reaction.emoji)}
          >
            <span className="reaction-emoji" aria-hidden="true">
              {reaction.emoji}
            </span>
            {reaction.count}
          </button>
        );
      })}
    </div>
  );
}
