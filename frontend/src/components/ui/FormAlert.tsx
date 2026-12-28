interface FormAlertProps {
  message: string | undefined;
}

export function FormAlert({ message }: FormAlertProps) {
  if (!message) {
    return null;
  }
  return (
    <p
      role="alert"
      className="m-0 rounded-button border border-danger-border px-3.5 py-2.5 text-error font-semibold text-danger"
    >
      {message}
    </p>
  );
}
