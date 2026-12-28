import { z } from 'zod';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z
  .string()
  .trim()
  .min(1, 'Email не може бути порожнім!')
  .regex(EMAIL_PATTERN, 'Невірний формат email!');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Пароль не може бути порожнім!'),
});

export type LoginValues = z.infer<typeof loginSchema>;
