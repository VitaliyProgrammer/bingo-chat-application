import { AppBackground } from './components/background/AppBackground';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { useAuth } from './features/auth/useAuth';
import { useResetToken } from './features/auth/useResetToken';
import { WelcomePage } from './features/auth/WelcomePage';
import { AppShell } from './features/shell/AppShell';
import { SessionQueryProvider } from './lib/query/SessionQueryProvider';
import { RealtimeProvider } from './lib/realtime/RealtimeProvider';
import { useI18n } from './lib/i18n/useI18n';

export function App() {
  const { t } = useI18n();
  const { state, logIn, register, startDemo, logOut } = useAuth();
  const { token: resetToken, finishReset } = useResetToken();

  if (resetToken) {
    return (
      <>
        <AppBackground />
        <ResetPasswordPage
          token={resetToken}
          onFinish={() => {
            finishReset();
            if (state.status === 'authenticated') {
              void logOut();
            }
          }}
        />
      </>
    );
  }

  return (
    <>
      <AppBackground />
      {state.status === 'checking' && (
        <p role="status" className="sr-only">
          {t.common.checkingSession}
        </p>
      )}
      {state.status === 'guest' && (
        <WelcomePage onLogin={logIn} onRegister={register} onStartDemo={startDemo} />
      )}
      {state.status === 'authenticated' && (
        <SessionQueryProvider key={state.user.id}>
          <RealtimeProvider>
            <AppShell user={state.user} onLogOut={logOut} />
          </RealtimeProvider>
        </SessionQueryProvider>
      )}
    </>
  );
}
