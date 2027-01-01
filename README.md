# 💬 Bingo Chat Application — Spring Boot + React

[![CI](https://github.com/VitaliyProgrammer/bingo-chat-application/actions/workflows/ci.yml/badge.svg)](https://github.com/VitaliyProgrammer/bingo-chat-application/actions/workflows/ci.yml)
[![Frontend](https://github.com/VitaliyProgrammer/bingo-chat-application/actions/workflows/frontend.yml/badge.svg)](https://github.com/VitaliyProgrammer/bingo-chat-application/actions/workflows/frontend.yml)
![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.4-6DB33F?logo=springboot&logoColor=white)
![WebSocket](https://img.shields.io/badge/Spring%20WebSocket-6.1.5-009688?logo=websocket&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring%20Security-6.2.3-FF69B4?logo=springsecurity&logoColor=white)
![JWT](https://img.shields.io/badge/JJWT-0.11.5-000000?logo=jsonwebtokens&logoColor=white)
![Hibernate](https://img.shields.io/badge/Hibernate-6.4.4-4B0082?logo=hibernate&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)
![Liquibase](https://img.shields.io/badge/Liquibase-4.24.0-2962FF?logo=liquibase&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-delayed--exchange-FF6600?logo=rabbitmq&logoColor=white)
![MapStruct](https://img.shields.io/badge/MapStruct-1.5.5-5C6BC0)
![Lombok](https://img.shields.io/badge/Lombok-1.18.30-BC2732)
![Swagger](https://img.shields.io/badge/springdoc--openapi-2.5.0-85EA2D?logo=swagger&logoColor=white)
![Actuator](https://img.shields.io/badge/Actuator%20%2B%20Micrometer-Prometheus-E6522C?logo=prometheus&logoColor=white)
![WebPush](https://img.shields.io/badge/Web%20Push-VAPID%205.1.2-7B68EE)
![JUnit5](https://img.shields.io/badge/JUnit5-5.10.2-25A162?logo=junit5&logoColor=white)
![Testcontainers](https://img.shields.io/badge/Testcontainers-MySQL%20%7C%20Redis%20%7C%20RabbitMQ-1D63ED?logo=testcontainers&logoColor=white)
![Checkstyle](https://img.shields.io/badge/Checkstyle-3.3.1-555555)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)

## 📌 Introduction

**Bingo Chat Application** is a full-stack real-time messenger: a production-style
Spring Boot back-end and a React desktop web client. It's not a CRUD demo with a WebSocket bolted on - the point
of the project is everything that makes a chat product actually survivable in
production: guaranteed message delivery even if a broker or the app itself crashes
mid-flight, correct behavior under concurrent writers, rate limiting against abuse,
and a security layer that was tested against real attack-shaped inputs, not just
happy paths.

The web client lives in [`frontend/`](frontend): React 19, TypeScript, Tailwind CSS v4 and
TanStack Query, with 13 themes, three interface languages (UK / EN / RU) and real-time updates over
STOMP. It is built for desktop browsers. How the code is organised:
[`docs/07-frontend-architecture.md`](docs/07-frontend-architecture.md); what to click:
[`docs/08-user-guide.md`](docs/08-user-guide.md).

The full technical breakdown lives in [`docs/`](docs/01-overview.md) - this README
is the map, not the territory.

## 🎯 What this project demonstrates

- 🧩 Two independent, correctly-scoped authentication mechanisms for two transports
  that don't share a threading model (REST vs STOMP/WebSocket)
- 🔑 Short-lived JWT access tokens (15 min) paired with revocable, single-use
  refresh tokens - a leaked access token expires fast, and a stolen refresh
  token is invalidated the moment it's used
- 📡 Reliable, at-least-once event delivery via the **Outbox pattern**, backed by a
  real broker (RabbitMQ) with a scheduled fallback so nothing gets silently lost
- 🔒 Concurrency correctness proven against a **real** database under real concurrent
  load (Testcontainers), not assumed from reading the code
- 🐛 A real, self-discovered production bug (non-atomic Redis rate-limit counter that
  could permanently lock a user out) - found, fixed with an atomic Lua script, and
  covered by a regression test
- ⚙ Idempotency and distributed locking with Redis, so the system is safe to scale
  to multiple instances without double-processing anything
- 🧪 A test suite split by cost: fast mocked unit/slice tests on every `mvn test`,
  and a separate Testcontainers integration suite on `mvn verify` for the things a
  mock structurally cannot prove

## 🧩 Features

**💬 Messaging**
- Private and group chats, with transferable group ownership
- Real-time delivery over WebSocket/STOMP with `SENT → DELIVERED → READ` tracking
- Message editing, pinning, replies, and capped emoji reactions in group chats
- Typing indicators, online presence, delayed reminders
- Web Push notifications for offline participants

**🛡 Moderation & safety**
- User-to-user blocking, enforced on both messaging and group invites
- Admin-only group moderation, protected by tested method-level authorization
- Rate limiting on auth endpoints and WebSocket subscribe/send, against brute-force and flood
- Password reset by email: one-time hashed links, no account enumeration, every session ended after the change

**🔁 Reliability**
- Outbox pattern: a message is never "sent" without a guaranteed delivery event
- Scheduled fallback re-processes anything the fast async path missed
- Idempotency guards on every consumer against at-least-once redelivery

## 🏗 Architecture at a glance

```mermaid
graph TD
    Client["Web browser (desktop)"]

    subgraph App["Spring Boot Application"]
        REST["REST Controllers"]
        WS["WebSocket / STOMP Controllers"]
        SEC["Security layer:<br/>JwtAuthenticationFilter, JwtChannelInterceptor,<br/>AuthRateLimitFilter, WebSocketSubscriptionGuard"]
        SVC["Service Layer"]
        OUTBOX["Outbox Publisher + Processor"]
    end

    MySQL[("MySQL 8")]
    Redis[("Redis 7")]
    RabbitMQ{{"RabbitMQ<br/>+ delayed-message plugin"}}

    Client -->|"HTTPS REST"| REST
    Client -->|"WS / STOMP"| WS
    REST --> SEC
    WS --> SEC
    SEC --> SVC
    SVC --> MySQL
    SVC --> Redis
    SVC --> OUTBOX
    OUTBOX --> MySQL
    OUTBOX -->|"publish"| RabbitMQ
    RabbitMQ -->|"consume"| SVC
    SVC -->|"broadcast"| WS
    WS -->|"push"| Client
```

Full sequence diagrams for authentication (HTTP vs WebSocket) and the complete
message send-to-delivery pipeline are in
[`docs/02-architecture.md`](docs/02-architecture.md).

## 🧱 Domain model

```mermaid
classDiagram
    class User {
        Long id
        String email
        String nickname
        String password
        String avatarUrl
        LocalDateTime lastInOnline
    }
    class Role {
        Long id
        RoleName roleName
    }
    class Chat {
        Long id
        ChatType chatType
        Long ownerId
        Long lastMessageSequence
        String lastMessageText
    }
    class Message {
        Long id
        String content
        MessageStatus status
        Long sequence
        Boolean isPinned
        LocalDateTime reminderAt
    }
    class MessageReaction {
        Long id
        String emoji
    }
    class BlockedUser {
        Long id
        LocalDateTime createdAt
    }
    class OutboxEvent {
        Long id
        String eventType
        String payload
        Boolean processed
        Integer retryCount
    }

    User "0..*" --> "0..*" Role : has
    User "1" --> "0..*" Message : sends
    User "0..*" --> "0..*" Chat : "participates in"
    Chat "1" --> "0..*" Message : contains
    Message "1" --> "0..*" MessageReaction : has
    Message "0..1" --> "0..1" Message : "replies to"
    User "1" --> "0..*" MessageReaction : reacts
    User "1" --> "0..*" BlockedUser : blocks
```

## 🧰 Technology stack

| Layer | Technology |
|---|---|
| Language / runtime | Java 17 |
| Framework | Spring Boot 3.2.4 |
| Real-time transport | WebSocket + STOMP |
| Security | Spring Security, JWT (jjwt) access tokens + Redis-backed refresh tokens, BCrypt |
| Persistence | Spring Data JPA / Hibernate, MySQL 8, Liquibase |
| Caching & ephemeral state | Redis 7 |
| Messaging | RabbitMQ + delayed-message plugin, Spring AMQP |
| Mapping | MapStruct, Lombok |
| Docs & observability | springdoc-openapi (Swagger), Actuator, Micrometer + Prometheus |
| Push notifications | Web Push (VAPID) |
| Testing | JUnit 5, Mockito, AssertJ, MockMvc, Testcontainers |
| Build & quality | Maven (Surefire + Failsafe), Checkstyle |
| Deployment | Docker (multi-stage build), Docker Compose |

Full stack breakdown with the reasoning behind every choice:
[`docs/03-tech-stack.md`](docs/03-tech-stack.md).

## 🐳 Infrastructure & Deployment

Docker Compose orchestrates the entire stack - web client, app, MySQL, Redis, RabbitMQ and Mailpit -
with dependency-aware healthchecks, so the app container only starts once every
dependency is actually ready, not just "started".

The web client ships as an nginx image: it serves the built React app and proxies `/api` and
`/ws` to the Spring app, so the browser sees a single origin in production exactly as it does
with the Vite dev server.

## 🛠 Getting started

**Prerequisites:** Docker, Docker Compose, a desktop browser. The full step-by-step setup, with a
check after every step and a troubleshooting table, is in [`docs/06-setup-guide.md`](docs/06-setup-guide.md).

```bash
git clone https://github.com/VitaliyProgrammer/bingo-chat-application.git
cd bingo-chat-application
docker compose up -d --build
```

Once it's up:

| What | Where |
|---|---|
| **BingoChat** | `http://localhost:5280` |
| Swagger UI | `http://localhost:8080/swagger-ui/index.html` |
| Health check | `http://localhost:8080/actuator/health` |
| STOMP test page | `http://localhost:8080/stomp-test.html` |
| Mailpit (local inbox) | `http://localhost:8025` |

```bash
docker compose down   # stop everything
```

### Try it in 30 seconds

No registration needed: on the welcome screen type any name under **"or try without signing up"**.
You join the shared demo room as a guest; the account disappears after 24 hours.

To see real-time delivery, open a **new tab, an incognito window or another browser**, enter a
different name and write to each other: messages, "typing…", read receipts and the unread counter
update live.

### Forgot your password?

On the **Log in** tab click **"Forgot password?"**, enter the email you signed up with and open the
link from the letter. How it behaves:

| Rule | Why |
|---|---|
| The answer is always "If an account with this email exists, we sent a link" | Nobody can use the form to find out who is registered |
| The link works **once** and for **30 minutes** | A leaked or old letter is useless |
| Asking again cancels the previous link | Only the newest letter counts |
| After the change you are signed out on **every device** | Whoever knew the old password loses access |
| 3 requests per 10 minutes | Protects inboxes from being flooded |
| Demo accounts get no letters | They have no real mailbox and live 24 hours |

Locally no real mail leaves your machine: `docker compose` starts **Mailpit**, which catches every
letter. Open `http://localhost:8025` to read it and click the link (it points to
`FRONTEND_URL`, `http://localhost:5280` by default; set `FRONTEND_URL=http://localhost:5180` when
you work with the Vite dev server).

On a server, point the same `MAIL_*` variables at any SMTP provider, no code changes:

```bash
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=your-login
MAIL_PASSWORD=your-smtp-key
MAIL_SMTP_AUTH=true
MAIL_STARTTLS=true
MAIL_FROM="BingoChat <you@example.com>"
FRONTEND_URL=https://your-domain
```

### Push notifications

Turn them on in **Settings → Notifications**. The browser asks for permission once; after that a
new message shows a system notification with the sender's avatar whenever the BingoChat tab is
hidden, minimised or closed, and clicking it opens that chat. While the tab is in front, the chat list
and the "ding" are enough, so no extra notification appears. Logging out removes the subscription from this
device.

The server signs pushes with a VAPID key pair. Generate one and put it in `.env` next to
`docker-compose.yml` (never commit it):

```bash
node -e "const c=require('crypto');const k=c.generateKeyPairSync('ec',{namedCurve:'prime256v1'}).privateKey.export({format:'jwk'});const b=(v)=>Buffer.from(v,'base64url');console.log('VAPID_PUBLIC_KEY='+Buffer.concat([Buffer.from([4]),b(k.x),b(k.y)]).toString('base64url'));console.log('VAPID_PRIVATE_KEY='+b(k.d).toString('base64url'))"
```

Without keys the app works as usual and the switch explains that push is not set up on the server.

### Admin access

Admins are set at deploy time, never by hand in the database. List their emails in
`BINGO_ADMIN_EMAILS` (comma-separated, e.g. in a `.env` file next to `docker-compose.yml`):

```bash
BINGO_ADMIN_EMAILS=you@example.com
```

Register with that email (or restart the app for an existing account) and the menu shows
**Admin**: the queue of user feedback with statuses and replies. Admins answer what users send
them; they cannot read private chats.

### Frontend (React)

With the backend running, start the web client in another terminal (Node.js 22.12+):

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5180`. The dev server forwards `/api/*` and `/ws` to the backend on
port 8080, so the browser talks to a single origin and no CORS setup is needed. The port is fixed
(`strictPort`): if 5180 is busy, Vite stops with an error instead of silently moving to another one.

## 🧪 Testing

```bash
mvn test      # fast unit + slice tests (Mockito, MockMvc) - no Docker required
mvn verify    # + integration tests against real MySQL/Redis/RabbitMQ (Testcontainers)
```

The integration suite exists specifically to prove what a mock structurally can't:
that a `SELECT ... FOR UPDATE` lock actually serializes concurrent writers, that a
Redis rate-limit counter is atomic under real concurrent load, and that hand-written
JPQL joins return correct rows against a real database.

## 📘 Documentation

- [**Overview & features**](docs/01-overview.md) — what the project does, quick start, how to run the tests
- [**Architecture**](docs/02-architecture.md) — authentication flows, message delivery pipeline, concurrency patterns, data model
- [**Tech stack**](docs/03-tech-stack.md) — every technology used, and why
- [**Production hardening**](docs/04-production-hardening.md) — six reliability fixes: fail-open rate limiting, upload validation, refresh tokens, and why each one was needed
- [**Frontend design system**](docs/05-frontend-design-system.md) — the visual contract of the React client: 13 themes as CSS variables, tokens, components, sound and unread-badge rules
- [**Setup guide**](docs/06-setup-guide.md) — step by step from a clean machine to a running app, with checks and troubleshooting
- [**Frontend architecture**](docs/07-frontend-architecture.md) — folder structure, data flow, session and token refresh, real time, notifications, i18n
- [**User guide**](docs/08-user-guide.md) — what to click: demo, sign up, password reset, chats, groups, messages, settings, themes, admin

## 📐 Diagrams

- [**General structure of the system**](diagrams/01-architecture-system.png) — how the overall project system works
- [**Internal message delivery system**](diagrams/02-delivery-path-system.png) — how the message delivery system works