import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { PasswordField } from '../../components/ui/PasswordField';
import { SubmitButton } from '../../components/ui/SubmitButton';
import { TextField } from '../../components/ui/TextField';
import { registerSchema, type RegisterValues } from './authSchemas';

interface RegisterFormProps {
  onSubmit: (values: RegisterValues) => void;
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
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_VALUES,
  });

  return (
    <form
      noValidate
      aria-label="Реєстрація"
      className="grid gap-3.5"
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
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
      <SubmitButton>Створити акаунт</SubmitButton>
    </form>
  );
}
