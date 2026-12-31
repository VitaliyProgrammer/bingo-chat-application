import './NewChat.css';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { Reveal } from '../../components/ui/Reveal';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { Switch } from '../../components/ui/Switch';
import { TextField } from '../../components/ui/TextField';
import { useI18n } from '../../lib/i18n/useI18n';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { createGroupChat, createPrivateChat, type FoundUser, type NewGroup } from './newChatApi';
import { SearchResults, SelectedMembers } from './MemberPicker';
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
        <div>
          <div
            role="group"
            aria-label={t.newChat.modesLabel}
            className="new-chat-modes"
            data-mode={mode}
          >
            <span aria-hidden="true" className="new-chat-mode-pill" />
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
          <Reveal isOpen={isGroup}>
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
          </Reveal>
        </div>
        <div>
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
          <Reveal isOpen={isGroup && members.length > 0}>
            <SelectedMembers members={members} onRemove={toggleMember} />
          </Reveal>
        </div>
        <div>
          <SearchResults
            search={search}
            isGroup={isGroup}
            selectedIds={members.map((member) => member.id)}
            isBusy={createChat.isPending}
            onChoose={chooseUser}
          />
          <Reveal isOpen={isGroup}>
            {members.length < MIN_GROUP_MEMBERS && (
              <p className="m-0 text-hint text-muted">{t.newChat.needMoreMembers}</p>
            )}
            <SubmitButton isPending={createChat.isPending} disabled={!canCreateGroup}>
              {createChat.isPending ? t.newChat.creating : t.newChat.createGroup}
            </SubmitButton>
          </Reveal>
        </div>
        <FormAlert message={createChat.isError ? t.newChat.createFailed : undefined} />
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
