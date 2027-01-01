# Relay: distributed URL shortener

## MVP, one vertical slice

- Anyone can submit a valid HTTP or HTTPS URL without creating an account.
- The service creates an 11-character, URL-safe random code.
- Opening `/{code}` redirects to the original destination and atomically increments its click counter.
- A link can optionally expire later; links created in this MVP do not expire.

The first implementation is one Next.js service backed by PostgreSQL. That is deliberate: build and understand the create/redirect path first, then add the distributed pieces without changing its public behavior. A PostgreSQL unique constraint is the collision backstop; the app retries a rare collision. Click counts are atomic, but each redirect currently writes to PostgreSQL, so this is not the final high-throughput design.

## Run it

1. Use Node.js 24.11+ and PostgreSQL 15+.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your local database.
3. From this directory, run `pnpm install`.
4. Create the table with `pnpm db:migrate`.
5. Start the app with `pnpm dev` and open `http://localhost:3000`.

## First implementation

- `POST /api/links` validates the destination and creates a link.
- `GET /{code}` resolves a code, increments its click count, and redirects.
- `db/migrations/001_create_links.sql` stores codes and destinations with a unique code constraint.

## Next steps

1. Add expiration and a link listing page.
2. Add rate limiting and abuse reporting before opening the service to public traffic.
3. Add Redis lookup caching, then move click events to a queue and analytics worker.
4. Add accounts, custom domains, deployment, and load testing when the MVP behavior is stable.
