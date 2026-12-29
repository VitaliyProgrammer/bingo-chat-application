import { useState } from 'react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useBlocking } from './useBlocking';

interface BlockUserActionProps {
  userId: number;
  userName: string;
}

export function BlockUserAction({ userId, userName }: BlockUserActionProps) {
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
          Розблокувати користувача
        </button>
      ) : (
        <button
          type="button"
          className="side-action"
          data-danger="true"
          disabled={blocking.isChanging}
          onClick={() => setIsConfirming(true)}
        >
          Заблокувати користувача
        </button>
      )}
      {isConfirming && (
        <ConfirmDialog
          title="Заблокувати користувача?"
          description={`${userName} більше не зможе листуватися з вами, доки ви не розблокуєте.`}
          confirmLabel="Заблокувати"
          onConfirm={confirmBlock}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </section>
  );
}
