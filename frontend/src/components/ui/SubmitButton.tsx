import type { ComponentProps } from 'react';

type SubmitButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  isPending?: boolean;
};

export function SubmitButton({
  className = '',
  isPending = false,
  ...buttonProps
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isPending}
      aria-busy={isPending}
      className={`brand-button mt-1 p-[15px] text-body font-bold disabled:cursor-wait disabled:opacity-75 ${className}`}
      {...buttonProps}
    />
  );
}
