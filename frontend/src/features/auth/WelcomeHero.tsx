import type { ReactNode } from 'react';
import mascotUrl from '../../assets/logo/mascot.webp';
import wordmarkUrl from '../../assets/logo/wordmark.webp';

interface Feature {
  title: string;
  description: string;
  icon: ReactNode;
}

const FEATURES: readonly Feature[] = [
  {
    title: 'Гарантована доставка',
    description: 'Повідомлення дійде, навіть якщо сервер на мить впаде.',
    icon: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  },
  {
    title: 'Живі статуси',
    description: 'Хто онлайн, хто друкує і хто вже прочитав.',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="9" opacity=".5" />
      </>
    ),
  },
  {
    title: 'Нагадування',
    description: 'Попросіть нагадати про повідомлення в потрібний час.',
    icon: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9 2h6" />
      </>
    ),
  },
];

export function WelcomeHero() {
  return (
    <section
      aria-label="Про BingoChat"
      className="grid content-center justify-items-center gap-4.5 border-b border-divider px-10 py-12 text-center desktop:border-r desktop:border-b-0"
    >
      <div className="grid justify-items-center">
        <img
          src={mascotUrl}
          alt=""
          width={799}
          height={368}
          className="h-auto w-[min(460px,82%)] mask-b-from-70% mask-b-to-98%"
        />
        <img
          src={wordmarkUrl}
          alt="BingoChat"
          width={964}
          height={240}
          className="relative -mt-8.5 h-auto w-[min(520px,92%)]"
        />
      </div>
      <p className="mt-1.5 mb-0 max-w-[26ch] font-display text-heading font-semibold">
        Месенджер, який не губить жодного повідомлення
      </p>
      <p className="m-0 max-w-[46ch] text-lead text-muted">
        Приватні й групові чати в реальному часі, статуси доставки, реакції, нагадування і
        push-сповіщення.
      </p>
      <ul className="m-0 mt-2 grid w-full max-w-[680px] list-none gap-3 p-0 desktop:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.title}
            className="glass-chip grid content-start gap-1.5 rounded-card p-3.5 text-left text-label text-muted"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-accent-text"
            >
              {feature.icon}
            </svg>
            <strong className="text-status text-ink">{feature.title}</strong>
            {feature.description}
          </li>
        ))}
      </ul>
    </section>
  );
}
