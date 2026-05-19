# SyncUp Backend

Realtime coaching feed API for **SyncUp**. Built with Node.js, Express, PostgreSQL (Prisma), Redis, and Socket.IO.

**Version:** `1.0.0`

## Prerequisites

- Node.js 18+
- PostgreSQL
- Redis

## Setup

1. **Clone and install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your database, Redis, and frontend URLs.

3. **Run database migrations**

   ```bash
   npm run db:migrate
   ```

## Run

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload (port from `PORT`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run production build (`node dist/index.js`) |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Run ESLint with auto-fix |
| `npm run db:studio` | Open Prisma Studio |

**Development (recommended):**

```bash
npm run dev
```

**Production:**

```bash
npm run build
npm start
```

The API listens on `http://localhost:4000` by default.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/feed` | List feed items (Redis cache, 60s TTL) |
| `POST` | `/feed` | Create feed item (`title`, `content`, `author`) |

### Socket.IO

- Event: `new_feed` — emitted when a feed item is created
- CORS origin: `FRONTEND_URL`

## Environment variables

See [`.env.example`](.env.example) for all required variables.

## Project structure

```
src/
├── config/       # Prisma, Redis, logger
├── controllers/
├── middleware/
├── routes/
├── services/
├── socket/
└── index.ts
prisma/
└── schema.prisma
```

## Stack

- Express
- Prisma + PostgreSQL
- Redis (feed cache)
- Socket.IO (realtime updates)
- Winston (logging)
