import type { LoginValues } from './authSchemas';
import { LoginForm } from './LoginForm';
import { WelcomeHero } from './WelcomeHero';

interface WelcomePageProps {
  onLogin: (values: LoginValues) => void;
}

export function WelcomePage({ onLogin }: WelcomePageProps) {
  return (
    <div className="relative z-1 p-2.5 phone:p-gutter">
      <main className="glass grid min-h-[calc(100vh-44px)] overflow-hidden rounded-window desktop:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <WelcomeHero />
        <section
          aria-labelledby="auth-title"
          className="grid content-center gap-4.5 px-4.5 py-7 phone:px-11 phone:py-10"
        >
          <div>
            <h1 id="auth-title" className="m-0 font-display text-display font-semibold">
              З поверненням!
            </h1>
            <p className="m-0 text-subtitle text-muted">Увійдіть, щоб продовжити розмови.</p>
          </div>
          <LoginForm onSubmit={onLogin} />
        </section>
      </main>
    </div>
  );
}
