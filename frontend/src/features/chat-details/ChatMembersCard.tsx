import { useState } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { PhotoButton } from '../../components/ui/PhotoButton';
import type { ChatMember } from './chatDetailsApi';
import { useI18n } from '../../lib/i18n/useI18n';

const COLLAPSED_COUNT = 5;

export interface MemberManagement {
  currentUserId: number;
  onMakeOwner: (member: ChatMember) => void;
  onRemove: (member: ChatMember) => void;
}

interface ChatMembersCardProps {
  members: ChatMember[] | undefined;
  isError: boolean;
  onRetry: () => void;
  management?: MemberManagement;
}

export function ChatMembersCard({ members, isError, onRetry, management }: ChatMembersCardProps) {
  const { t } = useI18n();
  const [isExpanded, setIsExpanded] = useState(false);
  const [openMemberId, setOpenMemberId] = useState<number | null>(null);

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
          <li key={member.id} className="member" data-open={openMemberId === member.id}>
            <PhotoButton imageUrl={member.avatarUrl} name={member.fullName}>
              <Avatar
                name={member.fullName}
                imageUrl={member.avatarUrl}
                color="personal"
                isOnline={member.isOnline}
                size={36}
                paletteIndex={index}
              />
            </PhotoButton>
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
            {management && member.id !== management.currentUserId && (
              <>
                <button
                  type="button"
                  className="member-more"
                  aria-label={t.group.memberActions(member.fullName)}
                  aria-expanded={openMemberId === member.id}
                  onClick={() =>
                    setOpenMemberId((current) => (current === member.id ? null : member.id))
                  }
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <circle cx="5" cy="12" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="19" cy="12" r="1.8" />
                  </svg>
                </button>
                {openMemberId === member.id && (
                  <div className="member-actions">
                    <button
                      type="button"
                      className="side-action"
                      onClick={() => {
                        setOpenMemberId(null);
                        management.onMakeOwner(member);
                      }}
                    >
                      {t.group.makeOwner}
                    </button>
                    <button
                      type="button"
                      className="side-action"
                      data-danger="true"
                      onClick={() => {
                        setOpenMemberId(null);
                        management.onRemove(member);
                      }}
                    >
                      {t.group.removeMember}
                    </button>
                  </div>
                )}
              </>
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
