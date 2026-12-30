import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '../../components/ui/FormAlert';
import { describeDemoError } from './authErrors';
import { createDemoSchema, type DemoValues } from './authSchemas';
import { useI18n } from '../../lib/i18n/useI18n';

interface DemoEntryProps {
  onStart: (name: string) => Promise<void>;
}

export function DemoEntry({ onStart }: DemoEntryProps) {
  const { t } = useI18n();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DemoValues>({
    resolver: zodResolver(createDemoSchema(t.validation)),
    defaultValues: { name: '' },
  });
  const nameError = errors.name?.message;

  async function submit(values: DemoValues) {
    try {
      await onStart(values.name);
    } catch (error) {
      setError('root.server', { message: describeDemoError(error, t.authErrors).message });
    }
  }

  return (
    <form
      noValidate
      aria-label={t.auth.demoLabel}
      className="grid gap-2.5"
      onSubmit={(event) => void handleSubmit(submit)(event)}
    >
      <div className="flex items-center gap-3 text-demo-divider text-faint before:h-px before:flex-1 before:bg-divider after:h-px after:flex-1 after:bg-divider">
        {t.auth.demoDivider}
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor={inputId} className="shrink-0 text-body font-semibold text-muted">
          {t.auth.demoEnterAs}
        </label>
        <div className="field-surface min-w-0 flex-1" data-invalid={Boolean(nameError)}>
          <input
            id={inputId}
            autoComplete="given-name"
            placeholder={t.auth.demoNamePlaceholder}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${errorId} ${hintId}` : hintId}
            className="w-full min-w-0 flex-1 border-0 bg-transparent py-3 text-body outline-none placeholder:text-faint"
            {...register('name')}
          />
          <button
            type="submit"
            aria-label={t.auth.demoSubmit}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="rounded-lg border-0 bg-transparent p-1.5 text-accent-text disabled:cursor-wait disabled:opacity-60"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
      {nameError && (
        <p id={errorId} className="m-0 text-error font-semibold text-danger">
          {nameError}
        </p>
      )}
      <FormAlert message={errors.root?.server?.message} />
      <p id={hintId} className="m-0 text-hint text-muted">
        {t.auth.demoHint}
      </p>
    </form>
  );
}
