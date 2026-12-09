# Infinity Online Test — Backend

Secure MERN online assessment backend.

The API uses Express 5 async handlers and a single centralized error middleware. Controllers use normal `async` functions; no async-handler wrapper or custom error class is needed.

## Requirements

- Node.js 18+
- MongoDB local instance or MongoDB Atlas database

## Setup

```bash
npm install
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your MongoDB URI, a long random JWT secret, and the exact frontend origin.

```bash
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

## Create the first admin

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run:

```bash
npm run seed:admin
```

Public signup always creates a student. It does not accept a role from the request body.

## API overview

All authenticated routes use an HTTP-only cookie. Axios must use `withCredentials: true`.

### Authentication

- `POST /api/auth/signup` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Admin question bank

All routes require an authenticated admin.

- `GET /api/questions?page=1&limit=20&active=true`
- `POST /api/questions` — `{ questionText, options, correctOption, explanation?, isActive? }`
- `PATCH /api/questions/:questionId`
- `DELETE /api/questions/:questionId`

`correctOption` is a zero-based option index.

### Student attempts

- `POST /api/attempts/start` — creates a 10-question, 10-minute attempt or resumes the existing active attempt.
- `GET /api/attempts/active` — restores the active attempt after refresh.
- `PUT /api/attempts/:attemptId/responses` — `{ questionId, selectedOption }`
- `POST /api/attempts/:attemptId/submit` — submits early; only one submission succeeds.
- `GET /api/attempts/:attemptId/result` — available only after submission.

### History

- `GET /api/history`

## Timer and answer security

- The backend stores `startedAt` and `expiresAt`; the browser does not own the deadline.
- The frontend computes the visible countdown from `expiresAt`.
- The API rejects answer changes after expiry.
- An in-process worker checks expired attempts every five seconds and finalizes them.
- The worker is a simple single-instance solution. If deploying multiple backend instances, move expiry processing to a shared job/worker system or rely on idempotent database claims with a dedicated worker.
- Question snapshots include correct answers in MongoDB, but the active-attempt API deliberately serializes only question ID, text, options, and question number.
- Results reveal correct answers only after submission.
- A partial unique index allows at most one in-progress attempt per student.

## Important deployment notes

- Set `NODE_ENV=production`.
- Set `CLIENT_URL` to the exact deployed frontend origin, without a trailing slash.
- Use a strong `JWT_SECRET` (at least 32 characters).
- Set `MONGODB_URI` to your production database.
- This backend uses credentialed cookies. The frontend must call Axios with `withCredentials: true`.
- Configure HTTPS on both frontend and backend in production. Production auth cookies use `SameSite=None; Secure` so the browser can send them when the frontend and API are deployed on different sites.
- The Origin check is a basic browser CSRF defense. Keep the frontend origin exact and do not use wildcard CORS.
- The expiry worker runs in each Node process; use one backend instance for this assignment unless you add a dedicated worker/queue.

The client includes SPA fallback configuration for Netlify/Cloudflare Pages (`public/_redirects`) and Vercel (`vercel.json`). For other static hosts, configure a rewrite from unknown paths to `/index.html` so refreshing routes such as `/dashboard/student` loads the React app.

## Important limitations to address before production

For a real high-stakes exam, add stronger anti-abuse controls, audit logs, email verification, password reset, request throttling on test endpoints, and a robust distributed expiry worker. Browser-based tests cannot fully prevent cheating or guarantee that a user cannot inspect their own submitted result.
