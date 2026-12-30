import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { PasswordField } from '../../components/ui/PasswordField';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { describeLoginError } from './authErrors';
import { createLoginSchema, type LoginValues } from './authSchemas';
import { ForgotPasswordDialog } from './ForgotPasswordDialog';
import { useI18n } from '../../lib/i18n/useI18n';

interface LoginFormProps {
  onSubmit: (values: LoginValues) => Promise<void>;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const { t } = useI18n();
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(createLoginSchema(t.validation)),
    defaultValues: { email: '', password: '' },
  });

  async function submit(values: LoginValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      setError('root.server', { message: describeLoginError(error, t.authErrors).message });
    }
  }

  return (
    <>
      <form
        noValidate
        aria-label={t.auth.loginTab}
        className="grid gap-3.5"
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          inputMode="email"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label={t.auth.password}
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <button
          type="button"
          className="-mt-1.5 justify-self-end border-0 bg-transparent p-0.5 text-label text-muted underline-offset-4 hover:text-ink hover:underline"
          onClick={() => {
            setIsForgotOpen(true);
          }}
        >
          {t.passwordReset.forgotLink}
        </button>
        <FormAlert message={errors.root?.server?.message} />
        <SubmitButton isPending={isSubmitting}>
          {isSubmitting ? t.auth.loggingIn : t.auth.logIn}
        </SubmitButton>
      </form>
      {isForgotOpen && (
        <ForgotPasswordDialog
          initialEmail={getValues('email')}
          onClose={() => {
            setIsForgotOpen(false);
          }}
        />
      )}
    </>
  );
}
