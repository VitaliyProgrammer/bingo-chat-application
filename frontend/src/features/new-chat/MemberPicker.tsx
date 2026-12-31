import { Avatar } from '../../components/ui/Avatar';
import { useI18n } from '../../lib/i18n/useI18n';
import { fullName } from '../../lib/names';
import type { FoundUser } from './newChatApi';
import type { useUserSearch } from './useUserSearch';

interface SelectedMembersProps {
  members: FoundUser[];
  onRemove: (user: FoundUser) => void;
}

export function SelectedMembers({ members, onRemove }: SelectedMembersProps) {
  const { t } = useI18n();

  return (
    <div className="grid gap-2">
      <p className="m-0 text-label font-semibold text-muted">
        {t.newChat.selected(members.length)}
      </p>
      <ul className="new-chat-chips">
        {members.map((member) => (
          <li key={member.id} className="new-chat-chip">
            {member.firstName}
            <button
              type="button"
              aria-label={t.newChat.removeMember(fullName(member))}
              onClick={() => onRemove(member)}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface SearchResultsProps {
  search: ReturnType<typeof useUserSearch>;
  isGroup: boolean;
  selectedIds: number[];
  isBusy: boolean;
  hiddenIds?: number[];
  onChoose: (user: FoundUser) => void;
}

export function SearchResults({
  search,
  isGroup,
  selectedIds,
  isBusy,
  hiddenIds = [],
  onChoose,
}: SearchResultsProps) {
  const { t } = useI18n();
  const users = search.users.filter((user) => !hiddenIds.includes(user.id));

  if (users.length === 0) {
    return (
      <p role="status" className="new-chat-status">
        {searchStatus(search, t.newChat)}
      </p>
    );
  }

  return (
    <ul className="new-chat-results" aria-busy={search.isWaiting}>
      {users.map((user) => (
        <li key={user.id}>
          <button
            type="button"
            className="new-chat-person"
            aria-pressed={isGroup ? selectedIds.includes(user.id) : undefined}
            disabled={isBusy}
            onClick={() => onChoose(user)}
          >
            <Avatar name={fullName(user)} color="personal" size={40} />
            <span className="grid min-w-0 grid-cols-1 flex-1 text-left">
              <b className="truncate text-body font-semibold">{fullName(user)}</b>
              <small className="truncate text-small text-muted">@{user.nickName}</small>
            </span>
            {isGroup && (
              <span className="new-chat-check" aria-hidden="true">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

type NewChatMessages = ReturnType<typeof useI18n>['t']['newChat'];

function searchStatus(search: ReturnType<typeof useUserSearch>, messages: NewChatMessages) {
  if (search.isTooShort) {
    return messages.typeMore;
  }
  if (search.isWaiting) {
    return messages.searching;
  }
  if (search.isError) {
    return messages.searchFailed;
  }
  return messages.nobodyFound;
}
