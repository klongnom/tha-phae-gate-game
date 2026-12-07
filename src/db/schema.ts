import {
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// THE LOST HISTORY: Tha Phae Gate — database schema
// All user-facing content is bilingual (title_th / title_en ...). The
// content_translations table can override any field without a code change.
// ---------------------------------------------------------------------------

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    displayName: text("display_name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("player"), // player | admin
    preferredLang: text("preferred_lang").notNull().default("th"), // th | en
    xp: integer("xp").notNull().default(0),
    level: integer("level").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("profiles_email_uq").on(t.email), index("profiles_xp_idx").on(t.xp)],
);

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("auth_sessions_token_uq").on(t.tokenHash),
    index("auth_sessions_profile_idx").on(t.profileId),
  ],
);

export const cases = pgTable(
  "cases",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    orderIndex: integer("order_index").notNull().default(1),
    titleTh: text("title_th").notNull(),
    titleEn: text("title_en").notNull(),
    summaryTh: text("summary_th").notNull(),
    summaryEn: text("summary_en").notNull(),
    eraTh: text("era_th").notNull().default(""),
    eraEn: text("era_en").notNull().default(""),
    coverImage: text("cover_image"),
    accent: text("accent").notNull().default("gold"),
    xpReward: integer("xp_reward").notNull().default(300),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cases_slug_uq").on(t.slug), index("cases_order_idx").on(t.orderIndex)],
);

export const missions = pgTable(
  "missions",
  {
    id: serial("id").primaryKey(),
    caseId: integer("case_id")
      .notNull()
      .references(() => cases.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    orderIndex: integer("order_index").notNull().default(1),
    titleTh: text("title_th").notNull(),
    titleEn: text("title_en").notNull(),
    briefingTh: text("briefing_th").notNull(),
    briefingEn: text("briefing_en").notNull(),
    objectiveTh: text("objective_th").notNull().default(""),
    objectiveEn: text("objective_en").notNull().default(""),
    puzzleType: text("puzzle_type").notNull().default("quiz"),
    xpReward: integer("xp_reward").notNull().default(100),
    passPercent: integer("pass_percent").notNull().default(50),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("missions_slug_uq").on(t.slug),
    index("missions_case_idx").on(t.caseId, t.orderIndex),
  ],
);

export const historicalSources = pgTable(
  "historical_sources",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    title: text("title").notNull(),
    author: text("author").notNull().default(""),
    publisher: text("publisher").notNull(),
    url: text("url").notNull().default(""),
    publishedYear: text("published_year").notNull().default(""),
    sourceType: text("source_type").notNull().default("government"), // government | academic | international | encyclopedia | media | book
    notesTh: text("notes_th").notNull().default(""),
    notesEn: text("notes_en").notNull().default(""),
    accessedAt: timestamp("accessed_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("historical_sources_code_uq").on(t.code)],
);

export const evidence = pgTable(
  "evidence",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    caseId: integer("case_id").references(() => cases.id, { onDelete: "set null" }),
    sourceId: integer("source_id").references(() => historicalSources.id, { onDelete: "restrict" }),
    titleTh: text("title_th").notNull(),
    titleEn: text("title_en").notNull(),
    descriptionTh: text("description_th").notNull(),
    descriptionEn: text("description_en").notNull(),
    factType: text("fact_type").notNull().default("fact"), // fact | inference | legend
    mediaKind: text("media_kind").notNull().default("illustration"), // illustration | schematic | document | photo | ai-illustration
    artKey: text("art_key").notNull().default("gate"),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("evidence_code_uq").on(t.code), index("evidence_case_idx").on(t.caseId)],
);

export const puzzles = pgTable(
  "puzzles",
  {
    id: serial("id").primaryKey(),
    missionId: integer("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    puzzleType: text("puzzle_type").notNull(),
    // Public scene layout only (hot-spot rectangles, labels). Correct answers
    // live in the answers table and are never sent to the browser.
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("puzzles_mission_uq").on(t.missionId)],
);

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    missionId: integer("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull().default(1),
    questionType: text("question_type").notNull().default("single"), // single | multi | hotspot | matching | timeline
    promptTh: text("prompt_th").notNull(),
    promptEn: text("prompt_en").notNull(),
    hintTh: text("hint_th").notNull().default(""),
    hintEn: text("hint_en").notNull().default(""),
    points: integer("points").notNull().default(20),
    explanationTh: text("explanation_th").notNull().default(""),
    explanationEn: text("explanation_en").notNull().default(""),
    evidenceId: integer("evidence_id").references(() => evidence.id, { onDelete: "set null" }),
    config: jsonb("config").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("questions_mission_order_uq").on(t.missionId, t.orderIndex),
    index("questions_mission_idx").on(t.missionId),
  ],
);

export const answers = pgTable(
  "answers",
  {
    id: serial("id").primaryKey(),
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull().default(1),
    answerTextTh: text("answer_text_th").notNull(),
    answerTextEn: text("answer_text_en").notNull(),
    isCorrect: boolean("is_correct").notNull().default(false),
    feedbackTh: text("feedback_th").notNull().default(""),
    feedbackEn: text("feedback_en").notNull().default(""),
    // matching: group = left item id; classify: group = bucket id
    groupKey: text("group_key"),
    groupLabelTh: text("group_label_th"),
    groupLabelEn: text("group_label_en"),
  },
  (t) => [
    uniqueIndex("answers_question_order_uq").on(t.questionId, t.orderIndex),
    index("answers_question_idx").on(t.questionId),
  ],
);

export const questionSources = pgTable(
  "question_sources",
  {
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => historicalSources.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.questionId, t.sourceId] })],
);

export const gameSessions = pgTable(
  "game_sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    missionId: integer("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("in_progress"), // in_progress | completed | failed
    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    score: integer("score").notNull().default(0),
    maxScore: integer("max_score").notNull().default(0),
    hintsUsed: integer("hints_used").notNull().default(0),
    wrongAttempts: integer("wrong_attempts").notNull().default(0),
    state: jsonb("state").$type<Record<string, unknown>>().notNull().default({}),
  },
  (t) => [
    index("game_sessions_profile_idx").on(t.profileId, t.missionId),
    index("game_sessions_mission_idx").on(t.missionId),
  ],
);

export const playerProgress = pgTable(
  "player_progress",
  {
    id: serial("id").primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    missionId: integer("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("available"), // available | in_progress | completed
    bestScore: integer("best_score").notNull().default(0),
    maxScore: integer("max_score").notNull().default(0),
    stars: integer("stars").notNull().default(0),
    attempts: integer("attempts").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("player_progress_uq").on(t.profileId, t.missionId),
    index("player_progress_mission_idx").on(t.missionId),
  ],
);

export const achievements = pgTable(
  "achievements",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    titleTh: text("title_th").notNull(),
    titleEn: text("title_en").notNull(),
    descriptionTh: text("description_th").notNull(),
    descriptionEn: text("description_en").notNull(),
    icon: text("icon").notNull().default("award"),
    xpReward: integer("xp_reward").notNull().default(50),
    conditionType: text("condition_type").notNull(), // missions_completed | case_completed | all_cases | perfect_mission | no_hint_mission | level | hotspots_found
    conditionValue: text("condition_value").notNull().default("1"),
  },
  (t) => [uniqueIndex("achievements_code_uq").on(t.code)],
);

export const playerAchievements = pgTable(
  "player_achievements",
  {
    id: serial("id").primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    achievementId: integer("achievement_id")
      .notNull()
      .references(() => achievements.id, { onDelete: "cascade" }),
    unlockedAt: timestamp("unlocked_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("player_achievements_uq").on(t.profileId, t.achievementId),
    index("player_achievements_profile_idx").on(t.profileId),
  ],
);

export const certificates = pgTable(
  "certificates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    certificateCode: text("certificate_code").notNull(),
    recipientName: text("recipient_name").notNull(),
    titleTh: text("title_th").notNull(),
    titleEn: text("title_en").notNull(),
    totalScore: integer("total_score").notNull().default(0),
    issuedAt: timestamp("issued_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("certificates_code_uq").on(t.certificateCode),
    uniqueIndex("certificates_profile_uq").on(t.profileId),
  ],
);

export const contentTranslations = pgTable(
  "content_translations",
  {
    id: serial("id").primaryKey(),
    entityType: text("entity_type").notNull(), // case | mission | question | answer | evidence | source | achievement
    entityId: text("entity_id").notNull(),
    field: text("field").notNull(),
    lang: text("lang").notNull(), // th | en
    value: text("value").notNull(),
    updatedBy: uuid("updated_by").references(() => profiles.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("content_translations_uq").on(t.entityType, t.entityId, t.field, t.lang),
    index("content_translations_entity_idx").on(t.entityType, t.entityId),
  ],
);

export const gameEvents = pgTable(
  "game_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "set null" }),
    sessionId: uuid("session_id").references(() => gameSessions.id, { onDelete: "set null" }),
    eventType: text("event_type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("game_events_profile_idx").on(t.profileId, t.createdAt),
    index("game_events_type_idx").on(t.eventType),
  ],
);

export const seedMeta = pgTable("seed_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
