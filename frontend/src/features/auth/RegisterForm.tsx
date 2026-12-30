import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { PasswordField } from '../../components/ui/PasswordField';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { describeRegisterError } from './authErrors';
import { createRegisterSchema, type RegisterValues } from './authSchemas';
import { useI18n } from '../../lib/i18n/useI18n';

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => Promise<void>;
}

const EMPTY_VALUES: RegisterValues = {
  firstName: '',
  lastName: '',
  nickName: '',
  email: '',
  password: '',
  repeatPassword: '',
};

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const { t } = useI18n();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(createRegisterSchema(t.validation)),
    defaultValues: EMPTY_VALUES,
  });

  async function submit(values: RegisterValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      const problem = describeRegisterError(error, t.authErrors);
      if (problem.field) {
        setError(problem.field, { message: problem.message }, { shouldFocus: true });
      } else {
        setError('root.server', { message: problem.message });
      }
    }
  }

  return (
    <form
      noValidate
      aria-label={t.auth.registerTab}
      className="grid gap-3.5"
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <div className="grid gap-3 phone:grid-cols-2">
        <TextField
          label={t.auth.firstName}
          autoComplete="given-name"
          placeholder={t.auth.firstNamePlaceholder}
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label={t.auth.lastName}
          autoComplete="family-name"
          placeholder={t.auth.lastNamePlaceholder}
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <TextField
        label={t.auth.nickName}
        autoComplete="nickname"
        autoCapitalize="off"
        spellCheck={false}
        placeholder="vitaliy.dev"
        leading={
          <span aria-hidden="true" className="text-faint">
            @
          </span>
        }
        error={errors.nickName?.message}
        {...register('nickName')}
      />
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
      <div className="grid gap-3 phone:grid-cols-2">
        <PasswordField
          label={t.auth.password}
          autoComplete="new-password"
          placeholder={t.auth.passwordPlaceholder}
          error={errors.password?.message}
          {...register('password')}
        />
        <TextField
          label={t.auth.repeatPassword}
          type="password"
          autoComplete="new-password"
          placeholder={t.auth.repeatPasswordPlaceholder}
          error={errors.repeatPassword?.message}
          {...register('repeatPassword')}
        />
      </div>
      <FormAlert message={errors.root?.server?.message} />
      <SubmitButton isPending={isSubmitting}>
        {isSubmitting ? t.auth.creatingAccount : t.auth.createAccount}
      </SubmitButton>
    </form>
  );
}
