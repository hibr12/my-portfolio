# Hibru Yitayew's portfolio

React/Vite runs on Vercel, Express runs on Render, and Prisma stores portfolio content, admins, contact messages, analytics, and uploaded files in Neon PostgreSQL.

## Environment settings

| Location | Variable | Purpose |
| --- | --- | --- |
| Cloud deployment credentials | `RENDER_API_KEY` | Manage the existing Render service; restrict its destination to `api.render.com`. |
| Cloud deployment credentials | `VERCEL_TOKEN` | Manage the portfolio's Vercel team/project; restrict its destination to `api.vercel.com`. |
| Render backend | `DATABASE_URL` | Private Neon PostgreSQL connection string. |
| Render backend | `JWT_SECRET` | Private random signing secret, at least 32 characters. |
| Render backend | `NODE_ENV` | `production` |
| Render backend | `CORS_ORIGIN` | `https://my-portfolio-irun.vercel.app` and any explicitly allowed frontend origins, comma-separated. |
| Render backend | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credentials for explicit first-time seeding. No default password is provided. |
| Vercel frontend | `VITE_API_URL` | `/api` |

Vercel's `frontend/vercel.json` forwards `/api/*` and `/uploads/*` to `https://my-portfolio-dglf.onrender.com`. Keep those rules before the SPA fallback. The Vite development server proxies the same paths to localhost port 5000. A separate frontend host can set `VITE_API_URL` to the full Render API URL and must be included in `CORS_ORIGIN`.

Never expose deployment tokens, database credentials, or JWT secrets using a `VITE_` prefix. Example env files contain placeholders only. Credentials previously committed to Git must be rotated at their providers; deleting a value from a file does not invalidate it or remove history.

## Local development

Configure `backend/.env` using `backend/.env.example` and your own development database. Configure `frontend/.env` using `frontend/.env.example`.

From `backend`, run `npm ci`, `npm run db:generate`, and `npm run dev`. From `frontend`, run `npm ci` and `npm run dev`.

For a **new, empty development database**, run `npm run db:push` and then `npm run seed` from `backend`. Seeding adds missing defaults while preserving accounts, passwords, messages, analytics, and edited content. It is an explicit setup operation, not part of routine deployment. The seed imports the current portfolio defaults from the frontend source, so run it from a complete repository checkout.

## Deployment

- Vercel: repository root directory `frontend`, build command `npm run build`, output `dist`, production branch `main`.
- Render: repository root directory `backend`, build command `npm ci && npm run db:generate && npm run db:prepare`, start command `npm start`, health check `/api/health`, production branch `main`.
- `db:prepare` creates only the missing `stored_files` table for the existing database. It never drops tables or reseeds portfolio data. Keep schema changes separate from content seeding.
- New admin uploads are stored in PostgreSQL and remain available after Render restarts. Existing `/assets/image/*` images are versioned with the frontend. Old uploads that were already lost from Render's ephemeral disk must be uploaded again.
- Contact submissions are stored in PostgreSQL even if email delivery fails. Create a sending key at [Resend](https://resend.com/api-keys) and set `RESEND_API_KEY` on the Render backend. With no `RESEND_FROM`, notifications use Resend’s test sender and the notification recipient must match the email on the Resend account. Set `CONTACT_NOTIFICATION_EMAIL` to choose a notification recipient independently of the admin login. If omitted, notifications go to `ADMIN_EMAIL`. To email other recipients and enable visitor confirmations, verify a sending domain in Resend and set `RESEND_FROM` to an address on that domain.

Run `npm test` in each directory and `npm run build` in `frontend` before pushing. `/api/health` returns HTTP 200 only when PostgreSQL responds, otherwise 503. Verify public data, admin authentication, and an upload round trip after deployment.
