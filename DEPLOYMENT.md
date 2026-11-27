# Deployment

## Vercel frontend

Import this repository into Vercel and set the project root to `caresync-frontend`.
Use the Vite preset, `npm ci` to install dependencies, `npm run build` to build,
and `dist` as the output directory. `caresync-frontend/vercel.json` enables
client-side route rewrites for React Router.

Set these Vercel environment variables for Production and Preview deployments:

```text
VITE_API_BASE_URL_SPRING=https://<spring-api-host>/api
VITE_API_BASE_URL_FLASK=https://<flask-api-host>
```

These are public frontend URLs, not secrets. Never put database credentials,
JWT signing secrets, or private API keys in a `VITE_` variable.

## API and database

Vercel hosts the frontend only. Deploy Spring Boot, PostgreSQL, and the Flask ML
service separately. The Spring service reads its database URL and username from
`SPRING_DATASOURCE_URL` and `SPRING_DATASOURCE_USERNAME`; set `DB_PASSWORD`,
`JWT_SECRET`, `ML_SERVICE_URL`, and `APP_CORS_ALLOWED_ORIGINS` in the backend
host's environment. Set `PORT` if the host assigns a port dynamically.

For cross-origin refresh cookies, set `AUTH_REFRESH_COOKIE_SECURE=true` and
`AUTH_REFRESH_COOKIE_SAME_SITE=None` on the Spring service. Use HTTPS and list
the exact frontend origin in `APP_CORS_ALLOWED_ORIGINS`, without a wildcard.
The Flask service uses `FRONTEND_ORIGINS` for its CORS allowlist and `PORT` for
its listening port.

Do not commit `.env` files, generated vector databases, downloaded guideline
PDFs, or local credentials. Rotate any credentials that have already been
committed before deploying.

## Local environment files

For local development, copy `.env.example` to `.env`, then fill in the
database password and a private JWT secret. The backend launcher reads `.env`;
the agents service loads it with `python-dotenv`. Copy
`caresync-frontend/.env.example` to `caresync-frontend/.env` for local API URLs.
The checked-in example files contain placeholders only.

Demo data seeding is disabled by default. To enable it locally, set
`CARESYNC_SEED_DEMO_DATA=true` and provide a private
`CARESYNC_DEMO_USER_PASSWORD`; do not enable demo seeding in production.
The standalone MySQL seed script also requires `CARESYNC_DB_HOST`,
`CARESYNC_DB_USER`, `CARESYNC_DB_PASSWORD`, `CARESYNC_DB_NAME`, and
`CARESYNC_SEED_USER_PASSWORD`.

The optional agents service also needs `JWT_SECRET` (the same value as Spring),
`GEMINI_API_KEY`, `SPRING_BOOT_URL`, `FRONTEND_ORIGINS`, and `PORT`. Configure
`AGENTS_SERVICE_URL` on Spring to the public agents-service URL when deployed.
