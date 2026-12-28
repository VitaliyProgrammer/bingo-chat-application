import { AppBackground } from './components/background/AppBackground';
import { useAuth } from './features/auth/useAuth';
import { WelcomePage } from './features/auth/WelcomePage';
import { AppShell } from './features/shell/AppShell';

export function App() {
  const { state, logIn, register, startDemo, logOut } = useAuth();

  return (
    <>
      <AppBackground />
      {state.status === 'checking' && (
        <p role="status" className="sr-only">
          Перевіряємо сесію…
        </p>
      )}
      {state.status === 'guest' && (
        <WelcomePage onLogin={logIn} onRegister={register} onStartDemo={startDemo} />
      )}
      {state.status === 'authenticated' && <AppShell user={state.user} onLogOut={logOut} />}
    </>
  );
}
