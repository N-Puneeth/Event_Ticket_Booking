# Progress

## Task 1: Project scaffold (2026-12-23)

Done:
- npm workspaces: `server/` and `client/`, with root scripts for lint, test, build and dev.
- Server: Express 5, Helmet, CORS, JSON body limit, 404 and error handlers, Zod-validated env, Mongoose connection that requires a replica set.
- `GET /api/health`: 200 when the database is connected, 503 when it is not.
- Client: Vite, React 19, Tailwind 4, React Router, TanStack Query. The home page shows live API and database status.
- Docker Compose: MongoDB 8 single-node replica set with an auto-initiating healthcheck.
- ESLint (flat config) and Jest in both packages. Server: 11 tests, client: 3 tests.
- `.gitignore` replaced (it was a Python template), `.env.example`, README, CLAUDE.md.

Not yet:
- Socket.IO is in the stack but not yet installed or wired. It will attach to the HTTP server in `server/src/index.js`.
- No data models, auth, events, seats or booking yet.

Notes:
- `npm audit` reports 0 vulnerabilities in production dependencies. Moderate and high advisories remain in dev-only test tooling (jest/jsdom transitive deps); their fixes need breaking downgrades.
- Client Jest uses Babel 7 presets because Jest's transformer is on `@babel/core` 7.
