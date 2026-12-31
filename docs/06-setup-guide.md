# 🛠 Setup Guide — from a clean machine to a running BingoChat

Follow the steps in order. Each one ends with a check, so you know it worked before moving on.

## Step 1. Install the tools

| Tool | Version | Needed for |
|---|---|---|
| Docker Desktop (with Docker Compose) | recent | Running the whole stack |
| Git | any | Getting the code |
| Node.js | 22.12+ | Only for frontend development (Step 7) |
| JDK + Maven | 17+ / 3.9+ | Only for backend tests (Step 8) |

✅ **Check:** `docker --version` and `git --version` print a version.

## Step 2. Get the code

```bash
git clone https://github.com/VitaliyProgrammer/bingo-chat-application.git
cd bingo-chat-application
```

✅ **Check:** the folder contains `docker-compose.yml`, `src/` and `frontend/`.

## Step 3. Create `.env` (optional)

Everything works without it. Create a `.env` file next to `docker-compose.yml` only for the features
below. The file is git-ignored: never commit it.

| Variable | Default | What it does |
|---|---|---|
| `BINGO_ADMIN_EMAILS` | empty | Comma-separated emails that get the **Admin** section |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | empty | Push notifications. Generate them as shown in the [README](../README.md#push-notifications) |
| `FRONTEND_URL` | `http://localhost:5280` | Base of the link in password-reset emails |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SMTP_AUTH`, `MAIL_STARTTLS`, `MAIL_FROM` | Mailpit | Where emails go. Locally they are caught by Mailpit; on a server point them at any SMTP provider |

Example:

```bash
BINGO_ADMIN_EMAILS=you@example.com
```

## Step 4. Start the stack

```bash
docker compose up -d --build
```

The first build takes a few minutes. Compose starts MySQL, Redis, RabbitMQ and Mailpit first, waits
until each one is healthy, then starts the Spring app and the nginx web client.

✅ **Check:** `docker compose ps` shows every service as `running` or `healthy`, and
`http://localhost:8080/actuator/health` answers `{"status":"UP"}`.

## Step 5. Open the app

| What | Address |
|---|---|
| **BingoChat** | http://localhost:5280 |
| Mailpit (local inbox) | http://localhost:8025 |
| Swagger UI (REST API) | http://localhost:8080/swagger-ui/index.html |
| Health check | http://localhost:8080/actuator/health |

✅ **Check:** the welcome screen with the goose opens. Continue with the [User Guide](08-user-guide.md).

## Step 6. Update or stop

| Task | Command |
|---|---|
| Rebuild after pulling new code | `docker compose up -d --build` |
| Rebuild only the web client | `docker compose up -d --build web` |
| Stop, keep the data | `docker compose stop` |
| Stop and remove containers, keep the data | `docker compose down` |
| Remove everything including the database | `docker compose down -v` |

## Step 7. Frontend development (optional)

Use this when you change React code and want instant reload. Steps 1–4 must be done: the dev server
talks to the backend from Docker.

1. Open a terminal in `frontend/`.
2. Install dependencies: `npm ci`.
3. Start the dev server: `npm run dev`.
4. Open http://localhost:5180.

The dev server forwards `/api` and `/ws` to `localhost:8080`, so there is no CORS setup. Port 5180 is
fixed: if it is busy, Vite stops with an error instead of picking another port.

| Command | What it checks |
|---|---|
| `npm run lint` | ESLint rules |
| `npm run typecheck` | TypeScript, strict mode |
| `npm run format:check` | Prettier formatting |
| `npm test` | Vitest + Testing Library |
| `npm run build` | Production build into `dist/` |

## Step 8. Backend tests (optional)

```bash
mvn test      # unit and slice tests, no Docker needed
mvn verify    # + integration tests on real MySQL, Redis and RabbitMQ (Testcontainers, needs Docker)
```

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `Connection refused` to `localhost:5672` or `6379` when starting the app from the IDE | RabbitMQ or Redis containers are not running | `docker compose up -d redis rabbitmq mailpit`, then start the app again. The IDE run uses a local MySQL on port 3306; the MySQL container is reachable only inside Docker |
| Port 8080 is already in use | The app runs twice: in Docker and in the IDE | Stop one of them (`docker compose stop app`) |
| The page shows an old version | The web image was not rebuilt, or the browser cached it | `docker compose up -d --build web`, then `Ctrl+F5` |
| No password-reset email | Mail goes to Mailpit locally | Open http://localhost:8025 |
| The notifications switch is disabled | No VAPID keys, or the browser blocked notifications | Add the keys (Step 3) or allow notifications for the site in the browser settings |
| Notifications are allowed but nothing appears | Windows hides them | Settings → System → Notifications: allow the browser and turn off Focus assist |
