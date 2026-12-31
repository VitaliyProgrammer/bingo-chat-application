# ⚛️ Frontend Architecture — how the React client works

The client lives in [`frontend/`](../frontend). It is a desktop single-page app: React 19,
TypeScript (strict), Tailwind CSS v4, TanStack Query 5, STOMP over WebSocket, Vitest.
The visual rules (themes, tokens, typography) are in
[`05-frontend-design-system.md`](05-frontend-design-system.md); this document is about the code.

## 1. Folder structure

```text
frontend/src
├── components/ui/   shared building blocks: Avatar, ModalDialog, Switch, TextField, Reveal, PhotoViewer…
├── features/        one folder per product area, each with its API calls, hooks, components and tests
│   ├── auth/            welcome page, sign up, log in, demo, password reset
│   ├── shell/           AppShell layout, side menu, resizable chat list
│   ├── chats/           chat list, filters, search, unread counters
│   ├── messages/        chat window, bubbles, composer, emoji, reactions, replies, editing
│   ├── chat-details/    right panel: profile, members, pinned messages, group management
│   ├── new-chat/        "New chat or group" dialog
│   ├── realtime/        message feed, typing, presence heartbeat, notifications
│   ├── reminders/       "Remind me…" and reminder toasts
│   ├── settings/        settings dialog, push switch, language sync
│   ├── profile/         profile photo upload and crop
│   ├── appearance/      theme picker
│   ├── feedback/        feedback form and history
│   └── admin/           feedback queue for admins
├── lib/             framework-free infrastructure
│   ├── api/             HTTP client, session and token refresh, upload URLs
│   ├── realtime/        STOMP client and React bindings
│   ├── i18n/            UK / EN / RU dictionaries and plural rules
│   ├── push/            Web Push subscription and system notifications
│   ├── sounds/          brand sounds and the "first unread" rule
│   └── query/           TanStack Query provider bound to the session
├── theme/           14 theme definitions and ThemeProvider
└── styles/          tokens, theme variables, global CSS
```

🔹 **Rule:** a feature may import from `components/`, `lib/` and other features' public files;
`lib/` never imports from `features/`. Tests sit next to the code they test.

## 2. Data flow

| Source | Tool | Example |
|---|---|---|
| Server state from REST | TanStack Query (`useQuery`, `useMutation`) | Chat list, message history, chat details |
| Live updates | STOMP subscription that writes into the same Query cache | A new message updates the history and the chat list without refetching |
| UI state | `useState` inside the component or a small hook | Open dialogs, selected chat, panel width |
| Preferences | `localStorage` | Theme, language, sounds, list width |

💡 There is no Redux or other global store: the Query cache **is** the client copy of the server,
and WebSocket events patch it in place (`chatListCache.ts`, `messageCache.ts`).

## 3. Authentication and session

1. Log in returns an **access token** (15 minutes) and a **refresh token**.
2. The access token lives only in memory. The refresh token is stored:
   - in `localStorage` for a normal account (stays logged in after a restart);
   - in `sessionStorage` for a demo account (one tab = one guest).
3. `apiClient` adds `Authorization: Bearer …` to every request. On `401` it calls `refreshSession()`
   once, retries the request, and ends the session if the refresh fails.
4. Several requests failing at the same moment share **one** refresh call (`refreshInFlight`).
5. The STOMP client refreshes the token in `beforeConnect`, so reconnects never use an expired one.

## 4. Real time

| Destination | Direction | Purpose |
|---|---|---|
| `/user/queue/messages` | server → client | New and changed messages for every chat of the user |
| `/topic/chat/{id}` | server → client | Typing, statuses and reactions in the open chat |
| `/user/queue/reminders` | server → client | Delivered reminders |
| `/app/chat.ack`, `/app/chat.read` | client → server | "Delivered" and "Read" receipts |
| `/app/presence.ping` | client → server | "I am online", every 20 seconds, also in a hidden tab |

The client reconnects every 3 seconds after a drop and exchanges heartbeats with the server.

## 5. Notifications and sounds

| Situation | What happens |
|---|---|
| The chat is open and the tab is visible | Marked as read, no sound |
| Another chat, tab visible | Chat moves to the top, unread counter grows, one "ding" on the first unread message |
| Tab hidden or browser minimised | System notification with the sender's avatar (when notifications are on) |
| Tab closed | Server sends a Web Push notification to the subscribed browser |

## 6. Internationalisation

- Three dictionaries in `lib/i18n/messages/`: `uk.ts` is the source, `en.ts` and `ru.ts` are typed
  against it, so a missing key is a compile error.
- `useI18n()` returns `t` (texts) and the current language; plurals go through `plural.ts`.
- The chosen language is sent to the server, so server texts (errors, "last seen") match it.

## 7. Theming

`ThemeProvider` writes `data-theme` and `data-tone` on `<html>`. Every colour in the app is a CSS
variable from `styles/themes.css`, so switching a theme changes no React state below the provider.

## 8. Quality gates

| Gate | Tool | Runs |
|---|---|---|
| Types | `tsc -b`, strict | locally and in CI |
| Lint | ESLint (React Hooks, TypeScript rules) | locally and in CI |
| Format | Prettier | locally and in CI |
| Tests | Vitest + Testing Library, jsdom | locally and in CI |
| Build | `vite build` | CI and the Docker image |

GitHub Actions run the **Frontend** workflow on every pull request.

## 9. Production build

`frontend/Dockerfile` builds the app with Node and serves `dist/` with nginx. nginx proxies `/api`
and `/ws` to the Spring app, so the browser sees one origin, exactly like the Vite dev server.
