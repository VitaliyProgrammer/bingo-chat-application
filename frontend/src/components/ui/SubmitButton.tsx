import type { ComponentProps } from 'react';

type SubmitButtonProps = Omit<ComponentProps<'button'>, 'type'>;

export function SubmitButton({ className = '', ...buttonProps }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      className={`brand-button mt-1 p-[15px] text-body font-bold ${className}`}
      {...buttonProps}
    />
  );
}
