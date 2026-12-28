import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { PasswordField } from '../../components/ui/PasswordField';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { describeRegisterError } from './authErrors';
import { registerSchema, type RegisterValues } from './authSchemas';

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
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_VALUES,
  });

  async function submit(values: RegisterValues) {
    try {
      await onSubmit(values);
    } catch (error) {
      const problem = describeRegisterError(error);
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
      aria-label="Реєстрація"
      className="grid gap-3.5"
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <div className="grid gap-3 phone:grid-cols-2">
        <TextField
          label="Ім'я"
          autoComplete="given-name"
          placeholder="Віталій"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label="Прізвище"
          autoComplete="family-name"
          placeholder="Петренко"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <TextField
        label="Нікнейм"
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
          label="Пароль"
          autoComplete="new-password"
          placeholder="мін. 8 символів"
          error={errors.password?.message}
          {...register('password')}
        />
        <TextField
          label="Повторіть пароль"
          type="password"
          autoComplete="new-password"
          placeholder="ще раз"
          error={errors.repeatPassword?.message}
          {...register('repeatPassword')}
        />
      </div>
      <FormAlert message={errors.root?.server?.message} />
      <SubmitButton isPending={isSubmitting}>
        {isSubmitting ? 'Створюємо акаунт…' : 'Створити акаунт'}
      </SubmitButton>
    </form>
  );
}
