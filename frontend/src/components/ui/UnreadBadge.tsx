import './UnreadBadge.css';
import { useI18n } from '../../lib/i18n/useI18n';

const MAX_SHOWN_COUNT = 99;

interface UnreadBadgeProps {
  count: number;
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  const { t } = useI18n();
  const shownCount = count > MAX_SHOWN_COUNT ? `${MAX_SHOWN_COUNT}+` : String(count);

  return (
    <span className="unread-badge">
      <span className="unread-badge-count" aria-hidden="true">
        {shownCount}
      </span>
      <span className="sr-only">{t.common.unread(count)}</span>
    </span>
  );
}
