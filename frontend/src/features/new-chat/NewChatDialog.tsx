import './NewChat.css';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Avatar } from '../../components/ui/Avatar';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { Switch } from '../../components/ui/Switch';
import { TextField } from '../../components/ui/TextField';
import { useI18n } from '../../lib/i18n/useI18n';
import { fullName } from '../../lib/names';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { createGroupChat, createPrivateChat, type FoundUser, type NewGroup } from './newChatApi';
import { useUserSearch } from './useUserSearch';

const MIN_GROUP_MEMBERS = 2;

type NewChatMode = 'person' | 'group';

type ChatTarget = { kind: 'person'; userId: number } | { kind: 'group'; group: NewGroup };

interface NewChatDialogProps {
  onClose: () => void;
  onCreated: (chatId: number) => void;
}

export function NewChatDialog({ onClose, onCreated }: NewChatDialogProps) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<NewChatMode>('person');
  const [searchText, setSearchText] = useState('');
  const [groupName, setGroupName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [members, setMembers] = useState<FoundUser[]>([]);
  const search = useUserSearch(searchText);

  const createChat = useMutation({
    mutationFn: (target: ChatTarget) =>
      target.kind === 'person' ? createPrivateChat(target.userId) : createGroupChat(target.group),
    onSuccess: async (chat) => {
      await queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
      onCreated(chat.id);
    },
  });

  const isGroup = mode === 'group';
  const canCreateGroup = groupName.trim().length > 0 && members.length >= MIN_GROUP_MEMBERS;

  function toggleMember(user: FoundUser) {
    setMembers((current) =>
      current.some((member) => member.id === user.id)
        ? current.filter((member) => member.id !== user.id)
        : [...current, user],
    );
  }

  function chooseUser(user: FoundUser) {
    if (isGroup) {
      toggleMember(user);
      return;
    }
    createChat.mutate({ kind: 'person', userId: user.id });
  }

  function submitGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isGroup || !canCreateGroup) {
      return;
    }
    createChat.mutate({
      kind: 'group',
      group: {
        name: groupName.trim(),
        participantIds: members.map((member) => member.id),
        isPrivate,
      },
    });
  }

  return (
    <ModalDialog
      title={t.newChat.title}
      subtitle={t.newChat.subtitle}
      className="new-chat-dialog"
      onClose={onClose}
    >
      <form className="grid gap-4" noValidate onSubmit={submitGroup}>
        <div role="group" aria-label={t.newChat.modesLabel} className="new-chat-modes">
          <ModeButton
            label={t.newChat.personMode}
            isActive={!isGroup}
            onSelect={() => setMode('person')}
          />
          <ModeButton
            label={t.newChat.groupMode}
            isActive={isGroup}
            onSelect={() => setMode('group')}
          />
        </div>
        {isGroup && (
          <>
            <TextField
              label={t.newChat.groupName}
              placeholder={t.newChat.groupNamePlaceholder}
              value={groupName}
              maxLength={100}
              autoComplete="off"
              onChange={(event) => setGroupName(event.target.value)}
            />
            <div className="new-chat-card">
              <span className="grid min-w-0 flex-1">
                <b id="new-chat-private" className="text-body font-semibold">
                  {t.newChat.privateGroup}
                </b>
                <small id="new-chat-private-hint" className="text-hint text-muted">
                  {t.newChat.privateGroupHint}
                </small>
              </span>
              <Switch
                checked={isPrivate}
                labelledBy="new-chat-private"
                describedBy="new-chat-private-hint"
                onChange={setIsPrivate}
              />
            </div>
          </>
        )}
        <TextField
          label={t.newChat.search}
          placeholder={t.newChat.searchPlaceholder}
          value={searchText}
          autoComplete="off"
          data-autofocus
          leading={
            <span aria-hidden="true" className="text-faint">
              @
            </span>
          }
          onChange={(event) => setSearchText(event.target.value)}
        />
        {isGroup && members.length > 0 && (
          <SelectedMembers members={members} onRemove={toggleMember} />
        )}
        <SearchResults
          search={search}
          isGroup={isGroup}
          selectedIds={members.map((member) => member.id)}
          isBusy={createChat.isPending}
          onChoose={chooseUser}
        />
        <FormAlert message={createChat.isError ? t.newChat.createFailed : undefined} />
        {isGroup && (
          <>
            {members.length < MIN_GROUP_MEMBERS && (
              <p className="m-0 text-hint text-muted">{t.newChat.needMoreMembers}</p>
            )}
            <SubmitButton isPending={createChat.isPending} disabled={!canCreateGroup}>
              {createChat.isPending ? t.newChat.creating : t.newChat.createGroup}
            </SubmitButton>
          </>
        )}
      </form>
    </ModalDialog>
  );
}

interface ModeButtonProps {
  label: string;
  isActive: boolean;
  onSelect: () => void;
}

function ModeButton({ label, isActive, onSelect }: ModeButtonProps) {
  return (
    <button type="button" aria-pressed={isActive} className="new-chat-mode" onClick={onSelect}>
      {label}
    </button>
  );
}

interface SelectedMembersProps {
  members: FoundUser[];
  onRemove: (user: FoundUser) => void;
}

function SelectedMembers({ members, onRemove }: SelectedMembersProps) {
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
  onChoose: (user: FoundUser) => void;
}

function SearchResults({ search, isGroup, selectedIds, isBusy, onChoose }: SearchResultsProps) {
  const { t } = useI18n();

  if (search.users.length === 0) {
    return (
      <p role="status" className="new-chat-status">
        {searchStatus(search, t.newChat)}
      </p>
    );
  }

  return (
    <ul className="new-chat-results" aria-busy={search.isWaiting}>
      {search.users.map((user) => (
        <li key={user.id}>
          <button
            type="button"
            className="new-chat-person"
            aria-pressed={isGroup ? selectedIds.includes(user.id) : undefined}
            disabled={isBusy}
            onClick={() => onChoose(user)}
          >
            <Avatar name={fullName(user)} color="personal" size={40} />
            <span className="grid min-w-0 flex-1 text-left">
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
