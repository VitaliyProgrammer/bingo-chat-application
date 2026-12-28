import { z } from 'zod';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const email = z
  .string()
  .trim()
  .min(1, 'Email не може бути порожнім!')
  .regex(EMAIL_PATTERN, 'Невірний формат email!');

function nameField(emptyMessage: string, sizeMessage: string) {
  return z.string().trim().min(1, emptyMessage).min(2, sizeMessage).max(50, sizeMessage);
}

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Пароль не може бути порожнім!'),
});

export type LoginValues = z.infer<typeof loginSchema>;

const filledRepeatPassword = z.object({ repeatPassword: z.string().min(1) });

export const registerSchema = z
  .object({
    firstName: nameField("Ім'я не може бути порожнім!", "Ім'я має містити від 2 до 50 символів!"),
    lastName: nameField(
      'Прізвище не може бути порожнім!',
      'Прізвище має містити від 2 до 50 символів!',
    ),
    nickName: nameField(
      'Нікнейм не може бути порожнім!',
      'Нікнейм має містити від 2 до 50 символів!',
    ),
    email: email.max(255, 'Email не може перевищувати 255 символів!'),
    password: z
      .string()
      .min(1, 'Пароль не може бути порожнім!')
      .min(8, 'Пароль має містити щонайменше 8 символів!'),
    repeatPassword: z.string().min(1, 'Повторення пароля не може бути порожнім!'),
  })
  .refine((values) => values.password === values.repeatPassword, {
    message: 'Паролі не збігаються!',
    path: ['repeatPassword'],
    when: (payload) => filledRepeatPassword.safeParse(payload.value).success,
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const demoSchema = z.object({
  name: nameField("Ім'я не може бути порожнім!", "Ім'я має містити від 2 до 50 символів!"),
});

export type DemoValues = z.infer<typeof demoSchema>;
