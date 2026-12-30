import { useState } from 'react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useI18n } from '../../lib/i18n/useI18n';
import type { ChatSummary } from '../chats/chatsApi';
import { AvatarFileInput } from '../profile/AvatarFileInput';
import { AddMembersDialog } from './AddMembersDialog';
import { GroupModerationDialog } from './GroupModerationDialog';
import type { ChatDetails, ChatMember } from './chatDetailsApi';
import { ChatMembersCard } from './ChatMembersCard';
import { useGroupActions } from './useGroupActions';

type PendingAction =
  | { kind: 'owner'; member: ChatMember }
  | { kind: 'remove'; member: ChatMember }
  | { kind: 'leave' };

interface GroupPanelProps {
  chat: ChatSummary;
  details: ChatDetails | undefined;
  isError: boolean;
  currentUserId: number;
  isSupport: boolean;
  onRetry: () => void;
}

export function GroupPanel({
  chat,
  details,
  isError,
  currentUserId,
  isSupport,
  onRetry,
}: GroupPanelProps) {
  const { t } = useI18n();
  const actions = useGroupActions(chat.chatId);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isModerating, setIsModerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const members = details?.members ?? [];
  const isOwner = members.some((member) => member.id === currentUserId && member.isAdmin);
  const canManage = isOwner && details?.blocked !== true;
  const mustTransferFirst = isOwner && members.length > 1;

  function confirmPending() {
    if (!pending) {
      return;
    }
    const onError = () => setError(t.group.actionFailed);
    setError(null);
    if (pending.kind === 'owner') {
      actions.transferOwnership.mutate(pending.member.id, { onError });
    } else if (pending.kind === 'remove') {
      actions.removeMember.mutate(pending.member.id, { onError });
    } else {
      actions.leave.mutate(undefined, { onError });
    }
    setPending(null);
  }

  const isPhotoBusy = actions.changeAvatar.isPending || actions.removeAvatar.isPending;

  return (
    <>
      <ChatMembersCard
        members={details?.members}
        isError={isError}
        onRetry={onRetry}
        management={
          canManage
            ? {
                currentUserId,
                onMakeOwner: (member) => setPending({ kind: 'owner', member }),
                onRemove: (member) => setPending({ kind: 'remove', member }),
              }
            : undefined
        }
      />
      {details && (
        <section className="side-card glass-chip side-card-actions">
          {details.blocked && <p className="side-card-hint">{t.group.blocked}</p>}
          {canManage && (
            <>
              <button type="button" className="side-action" onClick={() => setIsAdding(true)}>
                {t.group.addMembers}
              </button>
              <AvatarFileInput
                inputLabel={t.group.choosePhoto}
                buttonLabel={chat.avatarUrl ? t.group.changePhoto : t.group.addPhoto}
                buttonClassName="side-action"
                disabled={isPhotoBusy}
                onImage={(image) =>
                  actions.changeAvatar.mutate(image, {
                    onError: () => setError(t.group.photoFailed),
                  })
                }
                onError={setError}
              />
              {chat.avatarUrl && (
                <button
                  type="button"
                  className="side-action"
                  disabled={isPhotoBusy}
                  onClick={() =>
                    actions.removeAvatar.mutate(undefined, {
                      onError: () => setError(t.group.photoFailed),
                    })
                  }
                >
                  {t.group.removePhoto}
                </button>
              )}
            </>
          )}
          <button
            type="button"
            className="side-action"
            data-danger="true"
            disabled={mustTransferFirst || actions.leave.isPending}
            onClick={() => setPending({ kind: 'leave' })}
          >
            {t.group.leave}
          </button>
          {mustTransferFirst && <p className="side-card-hint">{t.group.ownerMustTransfer}</p>}
          {isSupport && (
            <button
              type="button"
              className="side-action"
              data-danger={!details.blocked}
              onClick={() => setIsModerating(true)}
            >
              {details.blocked ? t.group.unblockGroup : t.group.blockGroup}
            </button>
          )}
          {error && (
            <p role="alert" className="side-card-hint" data-tone="danger">
              {error}
            </p>
          )}
        </section>
      )}
      {isAdding && (
        <AddMembersDialog
          groupName={chat.userName}
          memberIds={members.map((member) => member.id)}
          addMembers={actions.addMembers}
          onClose={() => setIsAdding(false)}
        />
      )}
      {isModerating && details && (
        <GroupModerationDialog
          groupName={chat.userName}
          isBlocked={details.blocked}
          moderate={actions.moderate}
          onClose={() => setIsModerating(false)}
        />
      )}
      {pending && (
        <PendingConfirm
          pending={pending}
          onConfirm={confirmPending}
          onCancel={() => setPending(null)}
        />
      )}
    </>
  );
}

interface PendingConfirmProps {
  pending: PendingAction;
  onConfirm: () => void;
  onCancel: () => void;
}

function PendingConfirm({ pending, onConfirm, onCancel }: PendingConfirmProps) {
  const { t } = useI18n();

  if (pending.kind === 'leave') {
    return (
      <ConfirmDialog
        title={t.group.leaveTitle}
        description={t.group.leaveDescription}
        confirmLabel={t.group.leaveConfirm}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
  }

  const isOwnerChange = pending.kind === 'owner';
  return (
    <ConfirmDialog
      title={isOwnerChange ? t.group.ownerTitle : t.group.removeTitle}
      description={
        isOwnerChange
          ? t.group.ownerDescription(pending.member.fullName)
          : t.group.removeDescription(pending.member.fullName)
      }
      confirmLabel={isOwnerChange ? t.group.ownerConfirm : t.group.removeConfirm}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
