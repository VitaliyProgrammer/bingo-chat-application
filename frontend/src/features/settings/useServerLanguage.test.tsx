import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import type { CurrentUser } from '../auth/authApi';
import { I18nProvider } from '../../lib/i18n/I18nProvider';
import { updateServerLanguage } from './settingsApi';
import { useServerLanguage } from './useServerLanguage';

vi.mock('./settingsApi', () => ({ updateServerLanguage: vi.fn(() => Promise.resolve()) }));

const VITALIY: CurrentUser = {
  id: 1,
  firstName: 'Віталій',
  lastName: 'Коваль',
  nickName: 'vitaliy',
  email: 'vitaliy@example.com',
  avatarUrl: null,
  demo: false,
  admin: false,
  unreadFeedbackReplies: 0,
  preferredLanguage: 'EN',
};

function renderSync(user: CurrentUser) {
  const updateUser = vi.fn();
  const auth: AuthContextValue = {
    state: { status: 'authenticated', user },
    logIn: vi.fn(),
    register: vi.fn(),
    startDemo: vi.fn(),
    logOut: vi.fn(),
    updateUser,
  };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext value={auth}>
        <I18nProvider>{children}</I18nProvider>
      </AuthContext>
    </QueryClientProvider>
  );
  renderHook(() => useServerLanguage(), { wrapper });
  return updateUser;
}

describe('useServerLanguage', () => {
  it('sends the interface language when the server differs', async () => {
    const updateUser = renderSync(VITALIY);

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ preferredLanguage: 'UK' }));
    expect(updateServerLanguage).toHaveBeenCalledWith('uk');
  });

  it('stays quiet when the languages match', () => {
    vi.mocked(updateServerLanguage).mockClear();

    renderSync({ ...VITALIY, preferredLanguage: 'UK' });

    expect(updateServerLanguage).not.toHaveBeenCalled();
  });
});
