import { useId, type ComponentProps } from 'react';

interface TextAreaProps extends ComponentProps<'textarea'> {
  label: string;
  error?: string | undefined;
}

export function TextArea({ label, error, id, ...textAreaProps }: TextAreaProps) {
  const generatedId = useId();
  const textAreaId = id ?? generatedId;
  const errorId = `${textAreaId}-error`;
  const hasError = Boolean(error);

  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <label htmlFor={textAreaId} className="text-body font-semibold text-muted">
        {label}
      </label>
      <div className="field-surface items-stretch" data-invalid={hasError}>
        <textarea
          id={textAreaId}
          rows={4}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className="w-full min-w-0 flex-1 resize-y border-0 bg-transparent py-3 text-body outline-none placeholder:text-faint"
          {...textAreaProps}
        />
      </div>
      {hasError && (
        <p id={errorId} className="m-0 text-error font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
