import '../new-chat/NewChat.css';
import { useState, type FormEvent } from 'react';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { useI18n } from '../../lib/i18n/useI18n';
import { SearchResults, SelectedMembers } from '../new-chat/MemberPicker';
import type { FoundUser } from '../new-chat/newChatApi';
import { useUserSearch } from '../new-chat/useUserSearch';
import type { GroupActions } from './useGroupActions';

interface AddMembersDialogProps {
  groupName: string;
  memberIds: number[];
  addMembers: GroupActions['addMembers'];
  onClose: () => void;
}

export function AddMembersDialog({
  groupName,
  memberIds,
  addMembers,
  onClose,
}: AddMembersDialogProps) {
  const { t } = useI18n();
  const [searchText, setSearchText] = useState('');
  const [selected, setSelected] = useState<FoundUser[]>([]);
  const search = useUserSearch(searchText);

  function toggleMember(user: FoundUser) {
    setSelected((current) =>
      current.some((member) => member.id === user.id)
        ? current.filter((member) => member.id !== user.id)
        : [...current, user],
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected.length === 0) {
      return;
    }
    addMembers.mutate(
      selected.map((member) => member.id),
      { onSuccess: onClose },
    );
  }

  return (
    <ModalDialog
      title={t.group.addMembers}
      subtitle={groupName}
      className="new-chat-dialog"
      onClose={onClose}
    >
      <form className="grid gap-4" noValidate onSubmit={submit}>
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
        {selected.length > 0 && <SelectedMembers members={selected} onRemove={toggleMember} />}
        <SearchResults
          search={search}
          isGroup
          selectedIds={selected.map((member) => member.id)}
          hiddenIds={memberIds}
          isBusy={addMembers.isPending}
          onChoose={toggleMember}
        />
        <FormAlert message={addMembers.isError ? t.group.addFailed : undefined} />
        <SubmitButton isPending={addMembers.isPending} disabled={selected.length === 0}>
          {t.group.addConfirm(selected.length)}
        </SubmitButton>
      </form>
    </ModalDialog>
  );
}
