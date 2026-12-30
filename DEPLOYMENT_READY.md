# Production Deployment Guide

## Architecture

- Frontend and API use one Vercel deployment URL.
- The frontend is built with Vite and served from `client/dist`.
- Browser API calls use relative `/api` paths by default, so `VITE_API_BASE_URL` should remain blank for same-origin Vercel hosting.
- The API is deployed as a Vercel serverless function.
- PostgreSQL is the required centralized database.
- Authentication uses a signed, HttpOnly session cookie.
- Users are stored in PostgreSQL with roles: `ADMIN`, `HR`, `FACULTY`, and `GUIDE`.

## 1. Create the Database

Create a PostgreSQL database in Neon, Supabase, Railway, or AWS RDS. Copy the SSL connection string.

The value must look like:

```text
postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
```

## 2. Configure Vercel Environment Variables

Set these in Vercel Project Settings → Environment Variables:

- `DATABASE_URL`
- `SESSION_SECRET` — long random value
- `CORS_ORIGIN` — the final Vercel domain, or `*` only for temporary testing
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` — use a strong password
- `BOOTSTRAP_SECRET` — use a separate random value
- `NODE_ENV=production`

Do not commit real secrets.

## 3. Deploy

Connect this repository to Vercel. Vercel will use `vercel.json` and run:

```bash
npm run build
```

After the first deployment, initialize the database:

```bash
npm run deploy:database
```

Run this with the real production `DATABASE_URL` in the local environment or from the cloud provider's shell.

## 4. Create the Initial Admin

Call the bootstrap endpoint once:

```bash
curl -X POST https://YOUR-DOMAIN/api/auth/bootstrap-admin -H "x-bootstrap-secret: YOUR_BOOTSTRAP_SECRET"
```

If the deployment-level bootstrap route is restricted by the hosting environment, provide the users by calling `/api/auth/users` as an authenticated administrator instead.

The bootstrap endpoint creates no account unless `BOOTSTRAP_SECRET` is configured and no users exist. Remove `BOOTSTRAP_SECRET` after initialization.

Sign in at `https://YOUR-DOMAIN/` using `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then change the password outside the application or rotate credentials.

## 5. Maintenance

- Update code in the repository and redeploy on Vercel.
- Back up PostgreSQL regularly.
- Rotate `SESSION_SECRET`, database credentials, and bootstrap secrets periodically.
- Existing data remains centralized and is shared across all devices.
- `/health` is the deployment health endpoint.
- `/api/seed-database` is restricted to `ADMIN` users and should not be used on existing production data.

## Security Notes

- API routes require authentication.
- Session cookies are HttpOnly and Secure in production.
- Database seed operations require the `ADMIN` role.
- CORS is restricted by `CORS_ORIGIN` when configured.
- Vercel provides HTTPS on the public deployment domain.
