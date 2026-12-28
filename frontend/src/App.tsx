import { AppBackground } from './components/background/AppBackground';
import { SignedInScreen } from './features/auth/SignedInScreen';
import { useAuth } from './features/auth/useAuth';
import { WelcomePage } from './features/auth/WelcomePage';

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
      {state.status === 'authenticated' && <SignedInScreen user={state.user} onLogOut={logOut} />}
    </>
  );
}
