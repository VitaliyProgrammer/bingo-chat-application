import { AppBackground } from './components/background/AppBackground';
import { WelcomePage } from './features/auth/WelcomePage';

export function App() {
  return (
    <>
      <AppBackground />
      <WelcomePage onLogin={() => undefined} onRegister={() => undefined} />
    </>
  );
}
