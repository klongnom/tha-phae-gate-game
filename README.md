# THE LOST HISTORY: ปริศนาประวัติศาสตร์ประตูท่าแพ

Historical mystery detective game about Tha Phae Gate, Chiang Mai. Players investigate five cases (15 missions), collect evidence, earn XP, badges and a verifiable certificate. Bilingual (Thai / English). Every historical statement is labelled **fact / inference / tradition** and cites a named source.

---

## 1. Stack and adaptation note

The original brief asked for Vite + Supabase. This build runs on the platform-mandated stack, with equivalent components:

| Brief | This build | Notes |
|---|---|---|
| React + TypeScript + Tailwind | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 | Same UI stack |
| Vite | Next.js build pipeline | SSR + API routes in one app |
| Supabase PostgreSQL | PostgreSQL 15 + Drizzle ORM | Schema is plain PostgreSQL and runs unchanged on Supabase |
| Supabase Auth | Built-in auth: scrypt password hashing, HMAC-signed httpOnly session cookie, `auth_sessions` table | No third-party dependency |
| Supabase Storage | Local `uploads/` folder served by `/api/admin/media` | Swap for Supabase Storage in `src/app/api/admin/[resource]/route.ts` (`upload` / `media`) |
| Vercel | Any Node host | `npm run build && npm run start` |

Row Level Security is implemented as real PostgreSQL policies for a non-superuser role `app_user` (see `src/db/init.sql`). The app's connection pool uses the owner role (like Supabase `service_role`), so every user-scoped query is also filtered in SQL by the application; `withRls()` switches to `app_user` for the profile-update write so the policy is enforced by the database itself.

## 2. Setup

```bash
npm install
cp .env.example .env          # set DATABASE_URL and SESSION_SECRET
npx drizzle-kit push          # optional: the app also applies src/db/init.sql on first request
npm run dev                   # http://localhost:3000
```

Production: `npm run build && npm run start`.

**First request seeds the database** (schema + content + demo accounts) through `ensureSeeded()` in `src/lib/seed.ts`. It is idempotent and guarded by a transaction-level advisory lock.

### Demo accounts (created unless `DEMO_ACCOUNTS=off`)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@1234!` |
| Player | `player@example.com` | `Player@1234!` |

Change or disable them before any real deployment.

### Verify the engine

```bash
npx tsx scripts/verify-engine.ts
```

Walks all 15 missions through the real API-layer functions, checks unlock order, scoring, achievements, certificate and RLS.

## 3. Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/dashboard` | Dashboard (level, XP, rank, next mission, badges) |
| `/cases` | Case Files (5 cases, 15 missions) |
| `/play/[slug]` | Puzzle Room (game engine) |
| `/map` | Historical Map (interactive plan) |
| `/investigate` | Investigation Room (evidence unlocked by missions) |
| `/achievements` | Achievements + Leaderboard |
| `/library` | Knowledge Library (sources, evidence, glossary) |
| `/certificate` | Certificate + verification by code |
| `/settings` | Settings (name, language, password, data export) |
| `/admin` | Admin Panel (admin role only) |

Single-segment pages are served by `src/app/[section]/page.tsx`, which loads data and renders the views in `src/components/PlayerViews.tsx` and `src/components/KnowledgeViews.tsx`.

## 4. Game system

- **Question types:** single choice, multiple choice, hot-spot (hidden objects / map / old-vs-new), matching (pairs or fact–inference–legend buckets), timeline.
- **Server-authoritative grading:** the browser never receives `is_correct`, feedback or explanations before answering (`/api/game/load`). Up to 3 attempts per question; then the answer is revealed with an explanation. Hot-spot questions must be fully solved.
- **Scoring:** full points on the first try, ×0.7 after one wrong attempt, ×0.5 after more, ×0.6 when a hint was used (hot-spots: −8 % per wrong click, floor 40 %). Mission percent = awarded / maximum. Stars: ≥ 90 % → 3, ≥ 70 % → 2, ≥ pass mark → 1.
- **XP:** first pass = `xp_reward × (0.5 + 0.5 × percent)`; replay pays only for the improvement. Levels follow `LEVEL_THRESHOLDS` in `src/lib/format.ts`.
- **Unlocking:** a mission opens when the previous one (global order) is completed.
- **Hints:** one per question, recorded server-side.
- **Achievements:** 11 badges evaluated server-side after each mission.
- **Certificate:** issued once all published missions are passed; code `LH-YYYY-XXXXXX`, verifiable at `/certificate?code=…`.
- **Guest play:** the first mission can be tried without registering; the guest account can be upgraded to a real one without losing progress.

## 5. Database

Tables: `profiles`, `auth_sessions`, `cases`, `missions`, `questions`, `answers`, `evidence`, `puzzles`, `game_sessions`, `player_progress`, `achievements`, `player_achievements`, `certificates`, `historical_sources`, `content_translations`, `game_events`, `question_sources`, `seed_meta`.

- Drizzle definitions: `src/db/schema.ts`
- DDL, CHECK constraints, unique/foreign-key indexes, RLS policies: `src/db/init.sql`

`content_translations` overrides any bilingual field (case, mission, question, answer, evidence) at read time; admin edits write to it.

## 6. Admin panel

`/admin` (admin role) — add/edit/delete cases, missions, questions, options, evidence, sources, achievements; upload evidence images (PNG/JPG/WebP ≤ 4 MB, magic-byte checked); edit Thai/English side by side; view player statistics. The UI is generated from `src/lib/admin-schema.ts`, so new fields only need one definition. Hot-spot rectangles and scene layouts are seeded in `puzzles.config`; editing them from the UI is not yet exposed (see limitations).

## 7. Historical accuracy

Seeded sources include the Fine Arts Department (Regional Office 7), the Princess Maha Chakri Sirindhorn Anthropology Centre (archaeology and inscription databases), Chiang Mai Municipality, the Fine Arts Department national archives, UNESCO's tentative list, and clearly marked secondary sources (Wikipedia, media). Where sources conflict (year of the model photograph; year the old gate was demolished) the game teaches the disagreement instead of picking a side. All illustrations in the game are authored SVG drawings or schematics and are labelled as such — none is presented as a historical photograph.

## 8. Security

- scrypt password hashing with per-user salt; timing-safe comparison.
- HMAC-SHA256 signed session token in an httpOnly, SameSite=Lax cookie; only a SHA-256 hash is stored server-side; sessions expire after 14 days and are deleted on sign-out.
- Login rate limiting (per process).
- Server-side validation of all payloads; answers and scores are computed on the server.
- Uploads: type whitelist, size limit, magic-byte check, random filenames, no path traversal.
- Set `COOKIE_SECURE=true` and a strong `SESSION_SECRET` in production.

## 9. Development report

- **Phase 1 – Frontend foundation:** theme (dark navy / antique gold / parchment / burgundy), responsive shell, bilingual switching, home page, navigation. ✅
- **Phase 2 – Game engine:** five question types, scenes, hints, scoring, XP/levels, unlocking, achievements, leaderboard, certificate, guest play. ✅
- **Phase 3 – Database & admin:** 18 tables, constraints, indexes, RLS, seed content, schema-driven admin CRUD with upload and statistics. ✅
- **Phase 4 – Testing & deployment:** engine verification script (100 checks), type generation, TypeScript, production build, platform start + health check. ✅

### Known limitations / not done

- Hot-spot coordinates and scene drawings are seeded in code (`src/lib/content/scenes.ts`); the admin can edit text, sources and images but not scene geometry yet.
- No email verification or password reset (no mail provider configured).
- Rate limiting is in-memory (per process); use a shared store for multi-instance deployments.
- Local upload storage is not persistent on ephemeral hosts; move to Supabase Storage or S3 for production.
- The in-memory cache of `ensureSeeded` is per process; concurrent first requests are serialised by a PostgreSQL advisory lock.
- Thai/English content is seeded from code; the admin panel edits the database copy.
- Audio, social login and native apps are out of scope.
