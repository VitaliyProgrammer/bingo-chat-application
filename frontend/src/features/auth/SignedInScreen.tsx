import type { CurrentUser } from './authApi';

interface SignedInScreenProps {
  user: CurrentUser;
  onLogOut: () => Promise<void>;
}

export function SignedInScreen({ user, onLogOut }: SignedInScreenProps) {
  return (
    <main className="relative z-1 grid min-h-screen place-items-center p-gutter">
      <section className="glass grid max-w-md gap-3 rounded-dialog p-8 text-center">
        <h1 className="m-0 font-display text-display font-semibold">Привіт, {user.firstName}!</h1>
        <p className="m-0 text-subtitle text-muted">Ви увійшли як @{user.nickName}.</p>
        <button
          type="button"
          className="glass-chip mt-2 rounded-button px-5 py-3 font-bold text-ink"
          onClick={() => void onLogOut()}
        >
          Вийти
        </button>
      </section>
    </main>
  );
}
