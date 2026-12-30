import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { PasswordField } from '../../components/ui/PasswordField';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { useI18n } from '../../lib/i18n/useI18n';
import { resetPassword } from './authApi';
import { describeResetError } from './authErrors';
import { createResetPasswordSchema, type ResetPasswordValues } from './authSchemas';

interface ResetPasswordPageProps {
  token: string;
  onFinish: () => void;
}

export function ResetPasswordPage({ token, onFinish }: ResetPasswordPageProps) {
  const { t } = useI18n();
  const [isDone, setIsDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(createResetPasswordSchema(t.validation)),
    defaultValues: { password: '', repeatPassword: '' },
  });

  async function submit(values: ResetPasswordValues) {
    try {
      await resetPassword(token, values.password);
      setIsDone(true);
    } catch (error) {
      const problem = describeResetError(error, t.authErrors, t.passwordReset.linkExpired);
      setError('root.server', { message: problem.message });
    }
  }

  return (
    <div className="relative z-1 grid min-h-screen place-items-center p-2.5 phone:p-gutter">
      <main
        aria-labelledby="reset-title"
        className="glass grid w-full max-w-[440px] gap-4.5 rounded-window px-4.5 py-7 phone:px-9 phone:py-9"
      >
        <div className="grid gap-1">
          <h1 id="reset-title" className="m-0 font-display text-display font-semibold">
            {isDone ? t.passwordReset.resetDoneTitle : t.passwordReset.resetTitle}
          </h1>
          <p className="m-0 text-subtitle text-muted">
            {isDone ? t.passwordReset.resetDoneText : t.passwordReset.resetSubtitle}
          </p>
        </div>
        {isDone ? (
          <button
            type="button"
            className="brand-button p-[15px] text-body font-bold"
            onClick={onFinish}
          >
            {t.passwordReset.toLogin}
          </button>
        ) : (
          <form
            noValidate
            className="grid gap-3.5"
            onSubmit={(event) => void handleSubmit(submit)(event)}
          >
            <PasswordField
              label={t.passwordReset.newPassword}
              autoComplete="new-password"
              placeholder={t.auth.passwordPlaceholder}
              error={errors.password?.message}
              {...register('password')}
            />
            <PasswordField
              label={t.auth.repeatPassword}
              autoComplete="new-password"
              placeholder={t.auth.repeatPasswordPlaceholder}
              error={errors.repeatPassword?.message}
              {...register('repeatPassword')}
            />
            <FormAlert message={errors.root?.server?.message} />
            <SubmitButton isPending={isSubmitting}>
              {isSubmitting ? t.passwordReset.savingNewPassword : t.passwordReset.saveNewPassword}
            </SubmitButton>
            <button
              type="button"
              className="justify-self-center border-0 bg-transparent p-1 text-label text-muted underline-offset-4 hover:text-ink hover:underline"
              onClick={onFinish}
            >
              {t.passwordReset.toLogin}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
