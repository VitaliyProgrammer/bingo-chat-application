import { AppBackground } from './components/background/AppBackground';

export function App() {
  return (
    <>
      <AppBackground />
      <main className="relative z-1 p-gutter">
        <section className="glass inline-block rounded-card px-8 py-6">
          <h1 className="font-display text-heading font-semibold text-ink">BingoChat</h1>
        </section>
      </main>
    </>
  );
}
