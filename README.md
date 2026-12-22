# Zequel Platform

The Zequel app: an **AI classroom**. Upload your study materials, build a lesson from them, and an AI instructor teaches it on a live whiteboard (with voice), answers questions as you go, and generates notes, flashcards, and quizzes.

Next.js 16 · React 19 · Tailwind v4 · Supabase · OpenRouter · Zustand

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in the values
pnpm dev                     # http://localhost:3001
```

Other scripts: `pnpm build`, `pnpm start`, `pnpm type-check`.

## Environment

See `.env.example`. You need a Supabase project, an OpenRouter API key, and a Resend key (OTP and data-export emails).

## Database

This app shares one Supabase project with **zequel-admin** and **zequel-website**. This repo owns the core schema; run the files in `db/` in this order in the Supabase SQL editor:

1. `init.sql`
2. `002-security-and-documents.sql`
3. `ai-usage-latency.sql`
4. `subscription-events.sql`
5. `support-center.sql`

The admin dashboard adds its own tables (CMS, safety events, audit log); those scripts live in the admin repo's `db/` folder.

## Layout

- `app/` routes and API routes (`api/classroom`, `api/extract-text`, `api/memories`, `api/subscription`, ...)
- `components/workspace/classroom/` the classroom UI (library, whiteboard, class chat)
- `lib/classroom/` lesson engine, director, speech, prompts
- `lib/ai/` model router and AI service
- `lib/shared/` Supabase clients, rate limiting, subscription helpers (formerly the `@zequel/shared` package)
- `components/ui/` UI primitives (formerly `@zequel/ui`)

## Not in the monorepo anymore

The study, research, and coding modes were removed. Their database tables (`queries`, `conversations`, `messages`, `coding_*`) are untouched and can be dropped when you no longer need that data.
