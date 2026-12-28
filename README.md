# WA 2027 Golden-Year Planner

Public planning page for MyGreen Tax & Accounting. Illustrative estimates only — not formal tax or legal advice.

## Local

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open http://127.0.0.1:3000.

```bash
npm test
npm run build
```

Local development stores session requests in PGlite when `DATABASE_URL` is unset.

## Render

This is a Next.js app. `render.yaml` creates a web service and a Postgres database.

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Node: 22
- The process listens on `0.0.0.0` and Render's `PORT`
- Required env: `DATABASE_URL` from the Render Postgres instance
- `npm start` runs `scripts/migrate.mjs`, then `next start`

Render's free Postgres plan is time-limited. Upgrade the database before relying on stored session requests.
