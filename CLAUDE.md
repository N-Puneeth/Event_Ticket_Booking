# CLAUDE.md

SeatLock is a MERN event ticket booking site. Core promise: **two users can never book the same seat.**

## Rules (follow in every task)

- Do only the task given, then stop. **Never `git commit` or `git push`**; the owner does that.
- Stack: React, Vite, Tailwind, React Router, TanStack Query, Node.js, Express, MongoDB, Mongoose, Zod, Socket.IO. **JavaScript only** (no TypeScript).
- Keep code simple and readable. Validate all input (request bodies, params, query strings, env vars) with Zod. Never commit secrets.
- Before stopping, run lint, tests and build from the repo root, and fix any failures:
  `npm run lint`, `npm test`, `npm run build`
- Update `PROGRESS.md` after each task.
- Finish every task with:
  1. What was built
  2. How to check it
  3. Anything the owner must do themselves
  4. A suggested commit message

## Layout

- `server/`: Express API (CommonJS). `src/app.js` builds the app with no side effects; `src/index.js` loads env, connects to MongoDB and starts the HTTP server. Tests in `server/tests/` (Jest + Supertest).
- `client/`: React + Vite (ES modules). Tests sit next to components as `*.test.jsx` (Jest + Testing Library, jsdom).
- `docker-compose.yml`: MongoDB 8 as a single-node replica set `rs0` (transactions need a replica set).
- One `.env` at the repo root, read by the server (`--env-file-if-exists`) and by Vite's dev proxy.

## Conventions

- The server refuses to start unless MongoDB is a replica set. Seat booking must use transactions and/or unique indexes so a double booking is impossible at the database level, not just checked in code.
- API routes live under `/api`. Errors are JSON: `{ "error": "message" }`.
- Inject dependencies into `createApp` so routes can be tested without a real database.
