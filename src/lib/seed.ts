import fs from "node:fs/promises";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import { db, pool } from "@/db";
import * as s from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { SEED_ACHIEVEMENTS, SEED_CASES, SEED_EVIDENCE, SEED_SOURCES } from "@/lib/content";

const SEED_KEY = "content_v1";
const LOCK_ID = 728191;

let seedPromise: Promise<void> | null = null;

async function schemaExists(): Promise<boolean> {
  const res = await pool.query("SELECT to_regclass('public.cases') AS t");
  return Boolean(res.rows[0]?.t);
}

async function applyInitSql(): Promise<void> {
  const file = path.join(process.cwd(), "src", "db", "init.sql");
  const text = await fs.readFile(file, "utf8");
  await pool.query(text);
}

async function runSeed(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(${LOCK_ID})`);
    const existing = await tx.select().from(s.seedMeta).where(eq(s.seedMeta.key, SEED_KEY));
    if (existing.length) return;

    // 1. Sources -----------------------------------------------------------
    const sourceRows = await tx
      .insert(s.historicalSources)
      .values(
        SEED_SOURCES.map((src) => ({
          code: src.code,
          title: src.title,
          author: src.author,
          publisher: src.publisher,
          url: src.url,
          publishedYear: src.year,
          sourceType: src.type,
          notesTh: src.notesTh,
          notesEn: src.notesEn,
        })),
      )
      .returning();
    const sourceId = new Map(sourceRows.map((r) => [r.code, r.id]));

    // 2. Cases, missions, questions, answers, puzzles -----------------------
    const translations: Array<{ entityType: string; entityId: string; field: string; lang: string; value: string }> = [];
    const pushTr = (entityType: string, id: number | string, field: string, th: string, en: string) => {
      translations.push({ entityType, entityId: String(id), field, lang: "th", value: th });
      translations.push({ entityType, entityId: String(id), field, lang: "en", value: en });
    };
    const caseIdBySlug = new Map<string, number>();

    for (const c of SEED_CASES) {
      const [caseRow] = await tx
        .insert(s.cases)
        .values({
          slug: c.slug,
          orderIndex: c.order,
          titleTh: c.title.th,
          titleEn: c.title.en,
          summaryTh: c.summary.th,
          summaryEn: c.summary.en,
          eraTh: c.era.th,
          eraEn: c.era.en,
          accent: c.accent,
          xpReward: c.xpReward,
        })
        .returning();
      caseIdBySlug.set(c.slug, caseRow.id);
      pushTr("case", caseRow.id, "title", c.title.th, c.title.en);
      pushTr("case", caseRow.id, "summary", c.summary.th, c.summary.en);

      for (const [mi, m] of c.missions.entries()) {
        const [missionRow] = await tx
          .insert(s.missions)
          .values({
            caseId: caseRow.id,
            slug: m.slug,
            orderIndex: mi + 1,
            titleTh: m.title.th,
            titleEn: m.title.en,
            briefingTh: m.briefing.th,
            briefingEn: m.briefing.en,
            objectiveTh: m.objective.th,
            objectiveEn: m.objective.en,
            puzzleType: m.puzzleType,
            xpReward: m.xpReward,
            passPercent: m.passPercent,
          })
          .returning();
        pushTr("mission", missionRow.id, "title", m.title.th, m.title.en);
        pushTr("mission", missionRow.id, "briefing", m.briefing.th, m.briefing.en);

        await tx.insert(s.puzzles).values({
          missionId: missionRow.id,
          puzzleType: m.puzzleType,
          config: { scene: m.scene ?? null },
        });

        for (const [qi, q] of m.questions.entries()) {
          const [questionRow] = await tx
            .insert(s.questions)
            .values({
              missionId: missionRow.id,
              orderIndex: qi + 1,
              questionType: q.type,
              promptTh: q.prompt.th,
              promptEn: q.prompt.en,
              hintTh: q.hint.th,
              hintEn: q.hint.en,
              points: q.points,
              explanationTh: q.explanation.th,
              explanationEn: q.explanation.en,
              config: q.config ?? {},
            })
            .returning();
          pushTr("question", questionRow.id, "prompt", q.prompt.th, q.prompt.en);

          if (q.options.length) {
            await tx.insert(s.answers).values(
              q.options.map((o, oi) => ({
                questionId: questionRow.id,
                orderIndex: oi + 1,
                answerTextTh: o.th,
                answerTextEn: o.en,
                isCorrect: Boolean(o.correct),
                feedbackTh: o.fb?.th ?? "",
                feedbackEn: o.fb?.en ?? "",
                groupKey: o.group ?? null,
                groupLabelTh: o.groupLabel?.th ?? null,
                groupLabelEn: o.groupLabel?.en ?? null,
              })),
            );
          }

          const srcIds = (q.sources ?? []).map((code) => sourceId.get(code)).filter((v): v is number => typeof v === "number");
          if (srcIds.length) {
            await tx.insert(s.questionSources).values(srcIds.map((sourceIdValue) => ({ questionId: questionRow.id, sourceId: sourceIdValue })));
          }
        }
      }
    }

    // 3. Evidence (needs cases + sources) -----------------------------------
    for (const e of SEED_EVIDENCE) {
      const [row] = await tx
        .insert(s.evidence)
        .values({
          code: e.code,
          caseId: caseIdBySlug.get(e.caseSlug) ?? null,
          sourceId: sourceId.get(e.source) ?? null,
          titleTh: e.title.th,
          titleEn: e.title.en,
          descriptionTh: e.description.th,
          descriptionEn: e.description.en,
          factType: e.factType,
          mediaKind: e.mediaKind,
          artKey: e.artKey,
        })
        .returning();
      pushTr("evidence", row.id, "title", e.title.th, e.title.en);
      pushTr("evidence", row.id, "description", e.description.th, e.description.en);
    }

    // Link questions to evidence by code.
    const evRows = await tx.select({ id: s.evidence.id, code: s.evidence.code }).from(s.evidence);
    const evId = new Map(evRows.map((r) => [r.code, r.id]));
    const qRows = await tx.select({ id: s.questions.id, missionId: s.questions.missionId }).from(s.questions);
    const mRows = await tx.select({ id: s.missions.id, slug: s.missions.slug }).from(s.missions);
    const missionSlug = new Map(mRows.map((r) => [r.id, r.slug]));
    const questionByMissionSlug = new Map<string, number[]>();
    for (const q of qRows) {
      const slug = missionSlug.get(q.missionId);
      if (!slug) continue;
      const list = questionByMissionSlug.get(slug) ?? [];
      list.push(q.id);
      questionByMissionSlug.set(slug, list);
    }
    for (const c of SEED_CASES) {
      for (const m of c.missions) {
        const ids = questionByMissionSlug.get(m.slug) ?? [];
        for (const [qi, q] of m.questions.entries()) {
          const qid = ids[qi];
          const evid = q.evidence ? evId.get(q.evidence) : undefined;
          if (qid && evid) {
            await tx.update(s.questions).set({ evidenceId: evid }).where(eq(s.questions.id, qid));
          }
        }
      }
    }

    // 4. Achievements --------------------------------------------------------
    await tx.insert(s.achievements).values(
      SEED_ACHIEVEMENTS.map((a) => ({
        code: a.code,
        titleTh: a.title.th,
        titleEn: a.title.en,
        descriptionTh: a.description.th,
        descriptionEn: a.description.en,
        icon: a.icon,
        xpReward: a.xp,
        conditionType: a.conditionType,
        conditionValue: a.conditionValue,
      })),
    );

    // 5. Bilingual override rows (also editable in the Admin Panel) ----------
    for (let i = 0; i < translations.length; i += 200) {
      await tx.insert(s.contentTranslations).values(translations.slice(i, i + 200));
    }

    // 6. Demo accounts -------------------------------------------------------
    if (process.env.DEMO_ACCOUNTS !== "off") {
      await tx.insert(s.profiles).values([
        {
          email: "admin@example.com",
          displayName: "ผู้ดูแลระบบ (บัญชีทดสอบ)",
          passwordHash: hashPassword(process.env.DEMO_ADMIN_PASSWORD || "Admin@1234!"),
          role: "admin",
          preferredLang: "th",
        },
        {
          email: "player@example.com",
          displayName: "นักสืบทดสอบ (บัญชีทดสอบ)",
          passwordHash: hashPassword(process.env.DEMO_PLAYER_PASSWORD || "Player@1234!"),
          role: "player",
          preferredLang: "th",
        },
      ]);
    }

    await tx.insert(s.seedMeta).values({ key: SEED_KEY, value: new Date().toISOString() });
  });
}

/** Creates the schema (first run only) and seeds the content. Safe to call on every request. */
export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      if (!(await schemaExists())) {
        await applyInitSql();
      }
      await runSeed();
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
