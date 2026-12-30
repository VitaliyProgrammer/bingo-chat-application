import { z } from 'zod';
import type { Messages } from '../../lib/i18n/messages/uk';

type ValidationMessages = Messages['validation'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailField(messages: ValidationMessages) {
  return z.string().trim().min(1, messages.emailEmpty).regex(EMAIL_PATTERN, messages.emailFormat);
}

function nameField(emptyMessage: string, sizeMessage: string) {
  return z.string().trim().min(1, emptyMessage).min(2, sizeMessage).max(50, sizeMessage);
}

export function createLoginSchema(messages: ValidationMessages) {
  return z.object({
    email: emailField(messages),
    password: z.string().min(1, messages.passwordEmpty),
  });
}

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

const filledRepeatPassword = z.object({ repeatPassword: z.string().min(1) });

export function createRegisterSchema(messages: ValidationMessages) {
  return z
    .object({
      firstName: nameField(messages.firstNameEmpty, messages.firstNameSize),
      lastName: nameField(messages.lastNameEmpty, messages.lastNameSize),
      nickName: nameField(messages.nickNameEmpty, messages.nickNameSize),
      email: emailField(messages).max(255, messages.emailTooLong),
      password: z.string().min(1, messages.passwordEmpty).min(8, messages.passwordTooShort),
      repeatPassword: z.string().min(1, messages.repeatPasswordEmpty),
    })
    .refine((values) => values.password === values.repeatPassword, {
      message: messages.passwordsDiffer,
      path: ['repeatPassword'],
      when: (payload) => filledRepeatPassword.safeParse(payload.value).success,
    });
}

export type RegisterValues = z.infer<ReturnType<typeof createRegisterSchema>>;

export function createForgotPasswordSchema(messages: ValidationMessages) {
  return z.object({ email: emailField(messages) });
}

export type ForgotPasswordValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;

export function createResetPasswordSchema(messages: ValidationMessages) {
  return z
    .object({
      password: z.string().min(1, messages.passwordEmpty).min(8, messages.passwordTooShort),
      repeatPassword: z.string().min(1, messages.repeatPasswordEmpty),
    })
    .refine((values) => values.password === values.repeatPassword, {
      message: messages.passwordsDiffer,
      path: ['repeatPassword'],
      when: (payload) => filledRepeatPassword.safeParse(payload.value).success,
    });
}

export type ResetPasswordValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;

export function createDemoSchema(messages: ValidationMessages) {
  return z.object({
    name: nameField(messages.firstNameEmpty, messages.firstNameSize),
  });
}

export type DemoValues = z.infer<ReturnType<typeof createDemoSchema>>;
