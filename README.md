# Anchor

Personal daily tracking app. Mobile-first, dark mode, single-user.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key
cp .env.local.example .env.local
# edit .env.local and set ANTHROPIC_API_KEY

# 3. Run locally
npm run dev
# → http://localhost:3000
```

The SQLite database is created automatically at `./data/anchor.db` on first run.

## Features

- **Heute** — Daily check-in: sleep, training, social, agency, mood 1–5, one thought
- **Verlauf** — Last 30 days, tap to expand
- **Review** — Weekly Claude-powered feedback (German, no therapy-speak)

## Deploying to Vercel

SQLite does not work on Vercel's serverless runtime (read-only filesystem). To deploy:

1. Create a [Turso](https://turso.tech) database (free tier works)
2. Replace `better-sqlite3` with `@libsql/client`
3. Update `lib/db.ts` to use `createClient({ url, authToken })` from `@libsql/client`
4. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in Vercel env vars

For local use, SQLite works as-is.

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- better-sqlite3
- Anthropic SDK (claude-opus-4-7)
