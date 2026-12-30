import { useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import type { ChatMember } from './chatDetailsApi';
import { useI18n } from '../../lib/i18n/useI18n';

const COLLAPSED_COUNT = 5;

interface ChatMembersCardProps {
  members: ChatMember[] | undefined;
  isError: boolean;
  onRetry: () => void;
}

export function ChatMembersCard({ members, isError, onRetry }: ChatMembersCardProps) {
  const { t } = useI18n();
  const [isExpanded, setIsExpanded] = useState(false);

  if (isError) {
    return (
      <section className="side-card glass-chip">
        <h3>{t.chatDetails.members}</h3>
        <p className="side-card-note">{t.chatDetails.membersFailed}</p>
        <button type="button" className="side-more" onClick={onRetry}>
          {t.common.retry}
        </button>
      </section>
    );
  }

  if (!members) {
    return (
      <section className="side-card glass-chip" aria-busy="true">
        <h3>{t.chatDetails.members}</h3>
        <p className="side-card-note">{t.chatDetails.loading}</p>
      </section>
    );
  }

  const visibleMembers = isExpanded ? members : members.slice(0, COLLAPSED_COUNT);
  const hiddenCount = members.length - visibleMembers.length;

  return (
    <section className="side-card glass-chip">
      <h3>{t.chatDetails.membersCount(members.length)}</h3>
      <ul className="member-list">
        {visibleMembers.map((member, index) => (
          <li key={member.id} className="member">
            <Avatar
              name={member.fullName}
              imageUrl={member.avatarUrl}
              color="personal"
              isOnline={member.isOnline}
              size={36}
              paletteIndex={index}
            />
            <div className="min-w-0">
              <span className="block truncate">{member.fullName}</span>
              <small data-online={member.isOnline}>
                {member.isOnline ? t.common.online : (member.presenceStatus ?? '')}
              </small>
            </div>
            {member.isAdmin && (
              <span className="member-admin" title={t.common.adminTitle}>
                {t.common.admin}
              </span>
            )}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button type="button" className="side-more" onClick={() => setIsExpanded(true)}>
          {t.chatDetails.showAll(members.length)}
        </button>
      )}
    </section>
  );
}
