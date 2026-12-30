import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { useI18n } from '../../lib/i18n/useI18n';
import { requestPasswordReset } from './authApi';
import { describeDemoError } from './authErrors';
import { createForgotPasswordSchema, type ForgotPasswordValues } from './authSchemas';

interface ForgotPasswordDialogProps {
  initialEmail: string;
  onClose: () => void;
}

export function ForgotPasswordDialog({ initialEmail, onClose }: ForgotPasswordDialogProps) {
  const { t } = useI18n();
  const [isSent, setIsSent] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(createForgotPasswordSchema(t.validation)),
    defaultValues: { email: initialEmail },
  });

  async function submit(values: ForgotPasswordValues) {
    try {
      await requestPasswordReset(values.email);
      setIsSent(true);
    } catch (error) {
      setError('root.server', { message: describeDemoError(error, t.authErrors).message });
    }
  }

  if (isSent) {
    return (
      <ModalDialog
        title={t.passwordReset.sentTitle}
        subtitle={t.passwordReset.forgotSubtitle}
        onClose={onClose}
      >
        <div className="grid gap-4">
          <p role="status" className="m-0 text-hint text-muted">
            {t.passwordReset.sentText}
          </p>
          <button
            type="button"
            data-autofocus
            className="brand-button p-[15px] text-body font-bold"
            onClick={onClose}
          >
            {t.passwordReset.done}
          </button>
        </div>
      </ModalDialog>
    );
  }

  return (
    <ModalDialog
      title={t.passwordReset.forgotTitle}
      subtitle={t.passwordReset.forgotSubtitle}
      onClose={onClose}
    >
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <p className="m-0 text-hint text-muted">{t.passwordReset.forgotHint}</p>
        <TextField
          label={t.auth.email}
          type="email"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="you@example.com"
          data-autofocus
          error={errors.email?.message}
          {...register('email')}
        />
        <FormAlert message={errors.root?.server?.message} />
        <SubmitButton isPending={isSubmitting}>
          {isSubmitting ? t.passwordReset.sendingLink : t.passwordReset.sendLink}
        </SubmitButton>
      </form>
    </ModalDialog>
  );
}
