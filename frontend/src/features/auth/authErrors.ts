import { ApiError } from '../../lib/api/ApiError';

const TOO_MANY_REQUESTS = 429;
const UNREACHABLE_MESSAGE = "Не вдалося з'єднатися з сервером. Спробуйте ще раз.";

export interface ServerProblem<Field extends string> {
  field?: Field;
  message: string;
}

export function describeLoginError(error: unknown): ServerProblem<never> {
  if (error instanceof ApiError && error.code === 'AUTHENTICATION_FAILED') {
    return { message: 'Невірний email або пароль!' };
  }
  return describeCommonError(error);
}

export function describeRegisterError(error: unknown): ServerProblem<'email' | 'nickName'> {
  if (error instanceof ApiError && error.code === 'EMAIL_TAKEN') {
    return { field: 'email', message: 'Цей email вже зареєстровано!' };
  }
  if (error instanceof ApiError && error.code === 'NICKNAME_TAKEN') {
    return { field: 'nickName', message: 'Цей нікнейм вже зайнятий!' };
  }
  return describeCommonError(error);
}

export function describeDemoError(error: unknown): ServerProblem<never> {
  return describeCommonError(error);
}

function describeCommonError(error: unknown): ServerProblem<never> {
  if (!(error instanceof ApiError)) {
    return { message: UNREACHABLE_MESSAGE };
  }
  if (error.status === TOO_MANY_REQUESTS) {
    return { message: 'Забагато спроб. Спробуйте за хвилину.' };
  }
  if (error.code === 'VALIDATION_ERROR') {
    return { message: error.message };
  }
  return { message: UNREACHABLE_MESSAGE };
}
