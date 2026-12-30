import type { ReactNode } from 'react';
import mascotUrl from '../../assets/logo/mascot.webp';
import wordmarkUrl from '../../assets/logo/wordmark.webp';
import { useI18n } from '../../lib/i18n/useI18n';

interface Feature {
  id: 'delivery' | 'statuses' | 'reminders';
  icon: ReactNode;
}

const FEATURES: readonly Feature[] = [
  {
    id: 'delivery',
    icon: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  },
  {
    id: 'statuses',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="9" opacity=".5" />
      </>
    ),
  },
  {
    id: 'reminders',
    icon: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9 2h6" />
      </>
    ),
  },
];

export function WelcomeHero() {
  const { t } = useI18n();
  return (
    <section
      aria-label={t.auth.heroLabel}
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
        {t.auth.heroTitle}
      </p>
      <p className="m-0 max-w-[46ch] text-lead text-muted">{t.auth.heroLead}</p>
      <ul className="m-0 mt-2 grid w-full max-w-[680px] list-none gap-3 p-0 desktop:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={t.auth.features[feature.id].title}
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
            <strong className="text-status text-ink">{t.auth.features[feature.id].title}</strong>
            {t.auth.features[feature.id].description}
          </li>
        ))}
      </ul>
    </section>
  );
}
