-- ===========================================================================
-- THE LOST HISTORY: Tha Phae Gate — schema bootstrap
-- Idempotent. Applied automatically on first request (see src/lib/seed.ts)
-- and safe to run by hand:  psql "$DATABASE_URL" -f src/db/init.sql
-- The table definitions mirror src/db/schema.ts (Drizzle ORM).
-- ===========================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  display_name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin')),
  preferred_lang text NOT NULL DEFAULT 'th' CHECK (preferred_lang IN ('th', 'en')),
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  level integer NOT NULL DEFAULT 1 CHECK (level >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_uq ON profiles (email);
CREATE INDEX IF NOT EXISTS profiles_xp_idx ON profiles (xp);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS auth_sessions_token_uq ON auth_sessions (token_hash);
CREATE INDEX IF NOT EXISTS auth_sessions_profile_idx ON auth_sessions (profile_id);

-- 2. Content -----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cases (
  id serial PRIMARY KEY,
  slug text NOT NULL,
  order_index integer NOT NULL DEFAULT 1,
  title_th text NOT NULL,
  title_en text NOT NULL,
  summary_th text NOT NULL,
  summary_en text NOT NULL,
  era_th text NOT NULL DEFAULT '',
  era_en text NOT NULL DEFAULT '',
  cover_image text,
  accent text NOT NULL DEFAULT 'gold',
  xp_reward integer NOT NULL DEFAULT 300 CHECK (xp_reward >= 0),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS cases_slug_uq ON cases (slug);
CREATE INDEX IF NOT EXISTS cases_order_idx ON cases (order_index);

CREATE TABLE IF NOT EXISTS missions (
  id serial PRIMARY KEY,
  case_id integer NOT NULL REFERENCES cases (id) ON DELETE CASCADE,
  slug text NOT NULL,
  order_index integer NOT NULL DEFAULT 1,
  title_th text NOT NULL,
  title_en text NOT NULL,
  briefing_th text NOT NULL,
  briefing_en text NOT NULL,
  objective_th text NOT NULL DEFAULT '',
  objective_en text NOT NULL DEFAULT '',
  puzzle_type text NOT NULL DEFAULT 'quiz',
  xp_reward integer NOT NULL DEFAULT 100 CHECK (xp_reward >= 0),
  pass_percent integer NOT NULL DEFAULT 50 CHECK (pass_percent BETWEEN 0 AND 100),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS missions_slug_uq ON missions (slug);
CREATE INDEX IF NOT EXISTS missions_case_idx ON missions (case_id, order_index);

CREATE TABLE IF NOT EXISTS historical_sources (
  id serial PRIMARY KEY,
  code text NOT NULL,
  title text NOT NULL,
  author text NOT NULL DEFAULT '',
  publisher text NOT NULL,
  url text NOT NULL DEFAULT '',
  published_year text NOT NULL DEFAULT '',
  source_type text NOT NULL DEFAULT 'government'
    CHECK (source_type IN ('government', 'academic', 'international', 'encyclopedia', 'media', 'book')),
  notes_th text NOT NULL DEFAULT '',
  notes_en text NOT NULL DEFAULT '',
  accessed_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS historical_sources_code_uq ON historical_sources (code);

CREATE TABLE IF NOT EXISTS evidence (
  id serial PRIMARY KEY,
  code text NOT NULL,
  case_id integer REFERENCES cases (id) ON DELETE SET NULL,
  source_id integer REFERENCES historical_sources (id) ON DELETE RESTRICT,
  title_th text NOT NULL,
  title_en text NOT NULL,
  description_th text NOT NULL,
  description_en text NOT NULL,
  fact_type text NOT NULL DEFAULT 'fact' CHECK (fact_type IN ('fact', 'inference', 'legend')),
  media_kind text NOT NULL DEFAULT 'illustration'
    CHECK (media_kind IN ('illustration', 'schematic', 'document', 'photo', 'ai-illustration')),
  art_key text NOT NULL DEFAULT 'gate',
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS evidence_code_uq ON evidence (code);
CREATE INDEX IF NOT EXISTS evidence_case_idx ON evidence (case_id);

CREATE TABLE IF NOT EXISTS puzzles (
  id serial PRIMARY KEY,
  mission_id integer NOT NULL REFERENCES missions (id) ON DELETE CASCADE,
  puzzle_type text NOT NULL,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS puzzles_mission_uq ON puzzles (mission_id);

CREATE TABLE IF NOT EXISTS questions (
  id serial PRIMARY KEY,
  mission_id integer NOT NULL REFERENCES missions (id) ON DELETE CASCADE,
  order_index integer NOT NULL DEFAULT 1,
  question_type text NOT NULL DEFAULT 'single'
    CHECK (question_type IN ('single', 'multi', 'hotspot', 'matching', 'timeline')),
  prompt_th text NOT NULL,
  prompt_en text NOT NULL,
  hint_th text NOT NULL DEFAULT '',
  hint_en text NOT NULL DEFAULT '',
  points integer NOT NULL DEFAULT 20 CHECK (points > 0),
  explanation_th text NOT NULL DEFAULT '',
  explanation_en text NOT NULL DEFAULT '',
  evidence_id integer REFERENCES evidence (id) ON DELETE SET NULL,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS questions_mission_order_uq ON questions (mission_id, order_index);
CREATE INDEX IF NOT EXISTS questions_mission_idx ON questions (mission_id);

CREATE TABLE IF NOT EXISTS answers (
  id serial PRIMARY KEY,
  question_id integer NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  order_index integer NOT NULL DEFAULT 1,
  answer_text_th text NOT NULL,
  answer_text_en text NOT NULL,
  is_correct boolean NOT NULL DEFAULT false,
  feedback_th text NOT NULL DEFAULT '',
  feedback_en text NOT NULL DEFAULT '',
  group_key text,
  group_label_th text,
  group_label_en text
);
CREATE UNIQUE INDEX IF NOT EXISTS answers_question_order_uq ON answers (question_id, order_index);
CREATE INDEX IF NOT EXISTS answers_question_idx ON answers (question_id);

CREATE TABLE IF NOT EXISTS question_sources (
  question_id integer NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  source_id integer NOT NULL REFERENCES historical_sources (id) ON DELETE CASCADE,
  PRIMARY KEY (question_id, source_id)
);

-- 3. Gameplay ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  mission_id integer NOT NULL REFERENCES missions (id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  max_score integer NOT NULL DEFAULT 0 CHECK (max_score >= 0),
  hints_used integer NOT NULL DEFAULT 0 CHECK (hints_used >= 0),
  wrong_attempts integer NOT NULL DEFAULT 0 CHECK (wrong_attempts >= 0),
  state jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS game_sessions_profile_idx ON game_sessions (profile_id, mission_id);
CREATE INDEX IF NOT EXISTS game_sessions_mission_idx ON game_sessions (mission_id);

CREATE TABLE IF NOT EXISTS player_progress (
  id serial PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  mission_id integer NOT NULL REFERENCES missions (id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'in_progress', 'completed')),
  best_score integer NOT NULL DEFAULT 0 CHECK (best_score >= 0),
  max_score integer NOT NULL DEFAULT 0 CHECK (max_score >= 0),
  stars integer NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  completed_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS player_progress_uq ON player_progress (profile_id, mission_id);
CREATE INDEX IF NOT EXISTS player_progress_mission_idx ON player_progress (mission_id);

CREATE TABLE IF NOT EXISTS achievements (
  id serial PRIMARY KEY,
  code text NOT NULL,
  title_th text NOT NULL,
  title_en text NOT NULL,
  description_th text NOT NULL,
  description_en text NOT NULL,
  icon text NOT NULL DEFAULT 'award',
  xp_reward integer NOT NULL DEFAULT 50 CHECK (xp_reward >= 0),
  condition_type text NOT NULL,
  condition_value text NOT NULL DEFAULT '1'
);
CREATE UNIQUE INDEX IF NOT EXISTS achievements_code_uq ON achievements (code);

CREATE TABLE IF NOT EXISTS player_achievements (
  id serial PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  achievement_id integer NOT NULL REFERENCES achievements (id) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS player_achievements_uq ON player_achievements (profile_id, achievement_id);
CREATE INDEX IF NOT EXISTS player_achievements_profile_idx ON player_achievements (profile_id);

CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  certificate_code text NOT NULL,
  recipient_name text NOT NULL,
  title_th text NOT NULL,
  title_en text NOT NULL,
  total_score integer NOT NULL DEFAULT 0,
  issued_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS certificates_code_uq ON certificates (certificate_code);
CREATE UNIQUE INDEX IF NOT EXISTS certificates_profile_uq ON certificates (profile_id);

-- 4. Bilingual overrides + analytics ----------------------------------------
CREATE TABLE IF NOT EXISTS content_translations (
  id serial PRIMARY KEY,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  field text NOT NULL,
  lang text NOT NULL CHECK (lang IN ('th', 'en')),
  value text NOT NULL,
  updated_by uuid REFERENCES profiles (id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS content_translations_uq
  ON content_translations (entity_type, entity_id, field, lang);
CREATE INDEX IF NOT EXISTS content_translations_entity_idx
  ON content_translations (entity_type, entity_id);

CREATE TABLE IF NOT EXISTS game_events (
  id bigserial PRIMARY KEY,
  profile_id uuid REFERENCES profiles (id) ON DELETE SET NULL,
  session_id uuid REFERENCES game_sessions (id) ON DELETE SET NULL,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS game_events_profile_idx ON game_events (profile_id, created_at);
CREATE INDEX IF NOT EXISTS game_events_type_idx ON game_events (event_type);

CREATE TABLE IF NOT EXISTS seed_meta (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===========================================================================
-- 5. Row Level Security
-- The application pool connects as the table owner (like Supabase's
-- service_role) and therefore bypasses RLS. Everything that is scoped to a
-- player is ALSO filtered in SQL by the application. The policies below
-- apply to the non-superuser role `app_user`, which the app switches to via
-- withRls() for user-scoped writes and which a Supabase deployment would use
-- for direct client access with the anon/authenticated keys.
-- ===========================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
    CREATE ROLE app_user NOLOGIN;
  END IF;
  EXECUTE format('GRANT app_user TO %I', current_user);
END
$$;

GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;

CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS uuid
  LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION app_is_admin() RETURNS boolean
  LANGUAGE sql STABLE AS $$
  SELECT COALESCE(current_setting('app.current_role', true), '') = 'admin';
$$;

-- Own-row tables -------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_select ON profiles;
CREATE POLICY profiles_select ON profiles FOR SELECT
  USING (id = app_current_user_id() OR app_is_admin());
DROP POLICY IF EXISTS profiles_update ON profiles;
CREATE POLICY profiles_update ON profiles FOR UPDATE
  USING (id = app_current_user_id() OR app_is_admin())
  WITH CHECK (id = app_current_user_id() OR app_is_admin());

ALTER TABLE auth_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS auth_sessions_own ON auth_sessions;
CREATE POLICY auth_sessions_own ON auth_sessions FOR ALL
  USING (profile_id = app_current_user_id()) WITH CHECK (profile_id = app_current_user_id());

ALTER TABLE player_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS player_progress_own ON player_progress;
CREATE POLICY player_progress_own ON player_progress FOR ALL
  USING (profile_id = app_current_user_id() OR app_is_admin())
  WITH CHECK (profile_id = app_current_user_id());

ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS game_sessions_own ON game_sessions;
CREATE POLICY game_sessions_own ON game_sessions FOR ALL
  USING (profile_id = app_current_user_id() OR app_is_admin())
  WITH CHECK (profile_id = app_current_user_id());

ALTER TABLE player_achievements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS player_achievements_select ON player_achievements;
CREATE POLICY player_achievements_select ON player_achievements FOR SELECT
  USING (profile_id = app_current_user_id() OR app_is_admin());

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS certificates_select ON certificates;
CREATE POLICY certificates_select ON certificates FOR SELECT
  USING (profile_id = app_current_user_id() OR app_is_admin());

ALTER TABLE game_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS game_events_select ON game_events;
CREATE POLICY game_events_select ON game_events FOR SELECT
  USING (profile_id = app_current_user_id() OR app_is_admin());
DROP POLICY IF EXISTS game_events_insert ON game_events;
CREATE POLICY game_events_insert ON game_events FOR INSERT
  WITH CHECK (profile_id = app_current_user_id());

-- Public content: readable by everyone, writable by admins only --------------
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['cases', 'missions', 'questions', 'answers', 'evidence', 'puzzles',
                           'historical_sources', 'content_translations', 'achievements', 'question_sources']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', t || '_select', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR SELECT USING (true)', t || '_select', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', t || '_admin_write', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR ALL USING (app_is_admin()) WITH CHECK (app_is_admin())',
                   t || '_admin_write', t);
  END LOOP;
END
$$;
