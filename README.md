# SeatLock

An event ticket booking website built on the MERN stack. **Main promise: two users can never book the same seat**, even when they click at the same moment.

> Status: project scaffold. Booking features are in progress; see [PROGRESS.md](PROGRESS.md).

## Tech stack

| Layer    | Tools                                                    |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, TanStack Query |
| Backend  | Node.js, Express 5, Mongoose, Zod                        |
| Database | MongoDB 8 (replica set, for transactions)                |
| Tooling  | ESLint, Jest, Supertest, Testing Library, Docker Compose |

## Why a replica set?

Preventing double bookings needs MongoDB transactions, and MongoDB only allows transactions on a replica set. Docker Compose runs a single-node replica set (`rs0`) so local development matches production. The server checks this at startup and refuses to run against a standalone MongoDB.

## Getting started

Prerequisites: Node.js 22.9+ and Docker Desktop.

```bash
# 1. Install dependencies for both client and server
npm install

# 2. Create your local env file
cp .env.example .env

# 3. Start MongoDB (wait until it shows "healthy")
npm run db:up
docker compose ps

# 4. In one terminal: start the API on http://localhost:4000
npm run dev:server

# 5. In another terminal: start the client on http://localhost:5173
npm run dev:client
```

Open http://localhost:5173. The badge on the home page should read **API online, database connected**.

## Scripts (run from the repo root)

| Command              | What it does                                 |
| -------------------- | -------------------------------------------- |
| `npm run dev:server` | API with auto-restart on file changes        |
| `npm run dev:client` | Vite dev server, proxies `/api` to the API   |
| `npm run lint`       | ESLint in both packages                      |
| `npm test`           | Jest in both packages                        |
| `npm run build`      | Production build of the client               |
| `npm run db:up`      | Start MongoDB in Docker                      |
| `npm run db:down`    | Stop MongoDB (data is kept in a volume)      |

## API

### `GET /api/health`

```json
{ "status": "ok", "database": "connected", "uptimeSeconds": 42 }
```

Returns `200` when the database is connected and `503` with `"status": "degraded"` when it is not.

## Environment variables

Defined in `.env` at the repo root (see `.env.example`) and validated with Zod at startup.

| Name            | Default                 | Description                           |
| --------------- | ----------------------- | ------------------------------------- |
| `NODE_ENV`      | `development`           | `development`, `test` or `production` |
| `PORT`          | `4000`                  | API port                              |
| `MONGODB_URI`   | *(required)*            | Must point at a replica set           |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin                   |

## Project structure

```
.
├── client/              React app (Vite)
│   └── src/
│       ├── api/         fetch helpers
│       ├── components/
│       └── pages/
├── server/              Express API
│   ├── src/
│   │   ├── config/      env validation
│   │   ├── middleware/
│   │   └── routes/
│   └── tests/
└── docker-compose.yml   MongoDB replica set
```

## License

MIT
