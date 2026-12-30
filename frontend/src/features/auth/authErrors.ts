import { ApiError } from '../../lib/api/ApiError';
import type { Messages } from '../../lib/i18n/messages/uk';

type AuthErrorMessages = Messages['authErrors'];

const TOO_MANY_REQUESTS = 429;

export interface ServerProblem<Field extends string> {
  field?: Field;
  message: string;
}

export function describeLoginError(
  error: unknown,
  messages: AuthErrorMessages,
): ServerProblem<never> {
  if (error instanceof ApiError && error.code === 'AUTHENTICATION_FAILED') {
    return { message: messages.wrongCredentials };
  }
  return describeCommonError(error, messages);
}

export function describeRegisterError(
  error: unknown,
  messages: AuthErrorMessages,
): ServerProblem<'email' | 'nickName'> {
  if (error instanceof ApiError && error.code === 'EMAIL_TAKEN') {
    return { field: 'email', message: messages.emailTaken };
  }
  if (error instanceof ApiError && error.code === 'NICKNAME_TAKEN') {
    return { field: 'nickName', message: messages.nickNameTaken };
  }
  return describeCommonError(error, messages);
}

export function describeResetError(
  error: unknown,
  messages: AuthErrorMessages,
  linkExpiredMessage: string,
): ServerProblem<never> {
  if (error instanceof ApiError && error.code === 'BAD_REQUEST') {
    return { message: linkExpiredMessage };
  }
  return describeCommonError(error, messages);
}

export function describeDemoError(
  error: unknown,
  messages: AuthErrorMessages,
): ServerProblem<never> {
  return describeCommonError(error, messages);
}

function describeCommonError(error: unknown, messages: AuthErrorMessages): ServerProblem<never> {
  if (!(error instanceof ApiError)) {
    return { message: messages.unreachable };
  }
  if (error.status === TOO_MANY_REQUESTS) {
    return { message: messages.tooManyAttempts };
  }
  if (error.code === 'VALIDATION_ERROR') {
    return { message: error.message };
  }
  return { message: messages.unreachable };
}
