import { useState, type ReactNode } from 'react';
import { authPanelId, authTabId, type AuthMode } from './authModes';
import type { LoginValues, RegisterValues } from './authSchemas';
import { AuthTabs } from './AuthTabs';
import { ThemeButton } from '../appearance/ThemeButton';
import { ThemeDialog } from '../appearance/ThemeDialog';
import { DemoEntry } from './DemoEntry';
import { LanguageSwitch } from './LanguageSwitch';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { WelcomeHero } from './WelcomeHero';
import { useI18n } from '../../lib/i18n/useI18n';

interface WelcomePageProps {
  onLogin: (values: LoginValues) => Promise<void>;
  onRegister: (values: RegisterValues) => Promise<void>;
  onStartDemo: (name: string) => Promise<void>;
}

export function WelcomePage({ onLogin, onRegister, onStartDemo }: WelcomePageProps) {
  const { t } = useI18n();
  const [activeMode, setActiveMode] = useState<AuthMode>('register');
  const heading =
    activeMode === 'register'
      ? { title: t.auth.registerTitle, subtitle: t.auth.registerSubtitle }
      : { title: t.auth.loginTitle, subtitle: t.auth.loginSubtitle };
  const [isThemeDialogOpen, setIsThemeDialogOpen] = useState(false);

  return (
    <div className="relative z-1 p-2.5 phone:p-gutter">
      <main className="glass grid min-h-[calc(100vh-44px)] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-window desktop:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <WelcomeHero />
        <section
          aria-labelledby="auth-title"
          className="grid content-center gap-4.5 px-4.5 py-7 phone:px-11 phone:py-10"
        >
          <div key={activeMode} className="animate-fade-rise motion-reduce:animate-none">
            <h1 id="auth-title" className="m-0 font-display text-display font-semibold">
              {heading.title}
            </h1>
            <p className="m-0 text-subtitle text-muted">{heading.subtitle}</p>
          </div>
          <AuthTabs activeMode={activeMode} onChange={setActiveMode} />
          <div className="grid">
            <AuthPanel mode="register" activeMode={activeMode}>
              <RegisterForm onSubmit={onRegister} />
            </AuthPanel>
            <AuthPanel mode="login" activeMode={activeMode}>
              <LoginForm onSubmit={onLogin} />
            </AuthPanel>
          </div>
          <DemoEntry onStart={onStartDemo} />
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <LanguageSwitch />
            <ThemeButton onClick={() => setIsThemeDialogOpen(true)} />
          </div>
        </section>
      </main>
      {isThemeDialogOpen && <ThemeDialog onClose={() => setIsThemeDialogOpen(false)} />}
    </div>
  );
}

interface AuthPanelProps {
  mode: AuthMode;
  activeMode: AuthMode;
  children: ReactNode;
}

function AuthPanel({ mode, activeMode, children }: AuthPanelProps) {
  const isActive = mode === activeMode;
  const hiddenOffset = mode === 'login' ? 'translate-x-2.5' : '-translate-x-2.5';

  return (
    <div
      role="tabpanel"
      id={authPanelId(mode)}
      aria-labelledby={authTabId(mode)}
      inert={!isActive}
      className={`col-start-1 row-start-1 transition-[opacity,translate] motion-reduce:transition-none ${
        isActive
          ? 'opacity-100 delay-140 duration-440 ease-smooth'
          : `pointer-events-none opacity-0 duration-260 ease-out ${hiddenOffset}`
      }`}
    >
      {children}
    </div>
  );
}
