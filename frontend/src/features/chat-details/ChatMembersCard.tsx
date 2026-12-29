import { useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import type { ChatMember } from './chatDetailsApi';

const COLLAPSED_COUNT = 5;

interface ChatMembersCardProps {
  members: ChatMember[] | undefined;
  isError: boolean;
  onRetry: () => void;
}

export function ChatMembersCard({ members, isError, onRetry }: ChatMembersCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (isError) {
    return (
      <section className="side-card glass-chip">
        <h3>Учасники</h3>
        <p className="side-card-note">Не вдалося завантажити учасників.</p>
        <button type="button" className="side-more" onClick={onRetry}>
          Спробувати ще
        </button>
      </section>
    );
  }

  if (!members) {
    return (
      <section className="side-card glass-chip" aria-busy="true">
        <h3>Учасники</h3>
        <p className="side-card-note">Завантажуємо…</p>
      </section>
    );
  }

  const visibleMembers = isExpanded ? members : members.slice(0, COLLAPSED_COUNT);
  const hiddenCount = members.length - visibleMembers.length;

  return (
    <section className="side-card glass-chip">
      <h3>Учасники · {members.length}</h3>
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
                {member.isOnline ? 'онлайн' : (member.presenceStatus ?? '')}
              </small>
            </div>
            {member.isAdmin && (
              <span className="member-admin" title="Адміністратор групи">
                адмін
              </span>
            )}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button type="button" className="side-more" onClick={() => setIsExpanded(true)}>
          Показати всіх {members.length}
        </button>
      )}
    </section>
  );
}
