# Task Tracker

A small full-stack app: **FastAPI** backend, **React** (Vite) frontend, **Postgres** database.

## Run it (one command)

```bash
docker compose up --build
```

- App: http://localhost:3000
- API docs: http://localhost:8000/docs

## Run the integration test

The test makes real HTTP calls to the running API, which writes to real Postgres.

```bash
docker compose --profile test run --rm test
```

## API

| Method | Path              | Purpose                |
| ------ | ----------------- | ---------------------- |
| GET    | `/api/health`     | API + DB check         |
| GET    | `/api/tasks`      | List tasks (newest first) |
| POST   | `/api/tasks`      | Create `{ "title": "" }`  |
| PATCH  | `/api/tasks/{id}` | Toggle `{ "done": true }` |
| DELETE | `/api/tasks/{id}` | Delete a task          |

## Layout

```
backend/    FastAPI app, tests/, Dockerfile
frontend/   React + Vite, nginx.conf (proxies /api to the backend)
docker-compose.yml
```

Stop and wipe data: `docker compose down -v`
