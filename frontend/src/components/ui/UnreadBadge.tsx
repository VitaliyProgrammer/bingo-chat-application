import './UnreadBadge.css';
import { unreadLabel } from './unreadLabel';

const MAX_SHOWN_COUNT = 99;

interface UnreadBadgeProps {
  count: number;
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  const shownCount = count > MAX_SHOWN_COUNT ? `${MAX_SHOWN_COUNT}+` : String(count);

  return (
    <span className="unread-badge">
      <span className="unread-badge-count" aria-hidden="true">
        {shownCount}
      </span>
      <span className="sr-only">{unreadLabel(count)}</span>
    </span>
  );
}
