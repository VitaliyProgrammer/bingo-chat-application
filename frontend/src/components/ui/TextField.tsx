import { useId, type ComponentProps, type ReactNode } from 'react';

export interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  error?: string | undefined;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function TextField({ label, error, leading, trailing, id, ...inputProps }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hasError = Boolean(error);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-1.5">
      <label htmlFor={inputId} className="text-body font-semibold text-muted">
        {label}
      </label>
      <div className="field-surface" data-invalid={hasError}>
        {leading}
        <input
          id={inputId}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className="w-full min-w-0 flex-1 border-0 bg-transparent py-3 text-body outline-none placeholder:text-faint"
          {...inputProps}
        />
        {trailing}
      </div>
      {hasError && (
        <p id={errorId} className="m-0 text-error font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
