import { useState } from 'react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useBlocking } from './useBlocking';
import { useI18n } from '../../lib/i18n/useI18n';

interface BlockUserActionProps {
  userId: number;
  userName: string;
}

export function BlockUserAction({ userId, userName }: BlockUserActionProps) {
  const { t } = useI18n();
  const blocking = useBlocking(userId);
  const [isConfirming, setIsConfirming] = useState(false);

  if (!blocking.isReady) {
    return null;
  }

  function confirmBlock() {
    blocking.block();
    setIsConfirming(false);
  }

  return (
    <section className="side-card glass-chip side-card-actions">
      {blocking.isBlocked ? (
        <button
          type="button"
          className="side-action"
          disabled={blocking.isChanging}
          onClick={blocking.unblock}
        >
          {t.chatDetails.unblock}
        </button>
      ) : (
        <button
          type="button"
          className="side-action"
          data-danger="true"
          disabled={blocking.isChanging}
          onClick={() => setIsConfirming(true)}
        >
          {t.chatDetails.block}
        </button>
      )}
      {isConfirming && (
        <ConfirmDialog
          title={t.chatDetails.blockTitle}
          description={t.chatDetails.blockDescription(userName)}
          confirmLabel={t.chatDetails.blockConfirm}
          onConfirm={confirmBlock}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </section>
  );
}
