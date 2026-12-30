import { useState, type FormEvent } from 'react';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextArea } from '../../components/ui/TextArea';
import { useI18n } from '../../lib/i18n/useI18n';
import type { GroupActions } from './useGroupActions';

const REASON_MAX_LENGTH = 500;

interface GroupModerationDialogProps {
  groupName: string;
  isBlocked: boolean;
  moderate: GroupActions['moderate'];
  onClose: () => void;
}

export function GroupModerationDialog({
  groupName,
  isBlocked,
  moderate,
  onClose,
}: GroupModerationDialogProps) {
  const { t } = useI18n();
  const [reason, setReason] = useState('');
  const [isReasonMissing, setIsReasonMissing] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setIsReasonMissing(true);
      return;
    }
    moderate.mutate({ shouldBlock: !isBlocked, reason: trimmed }, { onSuccess: onClose });
  }

  return (
    <ModalDialog
      title={isBlocked ? t.group.unblockGroup : t.group.blockGroup}
      subtitle={groupName}
      onClose={onClose}
    >
      <form className="grid gap-4" noValidate onSubmit={submit}>
        <p className="m-0 text-hint text-muted">
          {isBlocked ? t.group.unblockGroupHint : t.group.blockGroupHint}
        </p>
        <TextArea
          label={t.group.reason}
          value={reason}
          maxLength={REASON_MAX_LENGTH}
          data-autofocus
          error={isReasonMissing ? t.group.reasonRequired : undefined}
          onChange={(event) => {
            setReason(event.target.value);
            setIsReasonMissing(false);
          }}
        />
        <FormAlert message={moderate.isError ? t.group.actionFailed : undefined} />
        <SubmitButton isPending={moderate.isPending}>
          {isBlocked ? t.group.unblockGroup : t.group.blockGroup}
        </SubmitButton>
      </form>
    </ModalDialog>
  );
}
