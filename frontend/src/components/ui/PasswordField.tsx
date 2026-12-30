import { useState } from 'react';
import { TextField, type TextFieldProps } from './TextField';
import { useI18n } from '../../lib/i18n/useI18n';

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailing'>;

export function PasswordField(props: PasswordFieldProps) {
  const { t } = useI18n();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const visibilityToggle = (
    <button
      type="button"
      aria-label={isPasswordVisible ? t.common.hidePassword : t.common.showPassword}
      className="rounded-lg border-0 bg-transparent p-1.5 text-muted"
      onClick={() => {
        setIsPasswordVisible((isVisible) => !isVisible);
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
  );

  return (
    <TextField
      {...props}
      type={isPasswordVisible ? 'text' : 'password'}
      trailing={visibilityToggle}
    />
  );
}
