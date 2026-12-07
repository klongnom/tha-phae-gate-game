import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { Bi, Lang } from "@/lib/format";
import { ensureSeeded } from "@/lib/seed";

// ---------------------------------------------------------------------------
// Shared mappers + read queries used by server components and the game engine.
// ---------------------------------------------------------------------------

export type TranslationMap = Map<string, string>;

export async function loadTranslations(): Promise<TranslationMap> {
  const rows = await db
    .select({
      t: s.contentTranslations.entityType,
      id: s.contentTranslations.entityId,
      f: s.contentTranslations.field,
      l: s.contentTranslations.lang,
      v: s.contentTranslations.value,
    })
    .from(s.contentTranslations);
  const map: TranslationMap = new Map();
  for (const r of rows) map.set(`${r.t}:${r.id}:${r.f}:${r.l}`, r.v);
  return map;
}

export function trField(map: TranslationMap, type: string, id: number | string, field: string, lang: Lang, fallback: string): string {
  return map.get(`${type}:${id}:${field}:${lang}`) ?? fallback;
}

export type SourceItem = {
  id: number;
  code: string;
  title: string;
  author: string;
  publisher: string;
  url: string;
  year: string;
  type: string;
  notes: Bi;
};

export function mapSource(row: typeof s.historicalSources.$inferSelect): SourceItem {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    author: row.author,
    publisher: row.publisher,
    url: row.url,
    year: row.publishedYear,
    type: row.sourceType,
    notes: { th: row.notesTh, en: row.notesEn },
  };
}

export type PublicEvidence = {
  id: number;
  code: string;
  title: Bi;
  description: Bi;
  factType: string;
  mediaKind: string;
  artKey: string;
  imageUrl: string | null;
  source: SourceItem | null;
};

export function mapEvidence(
  row: typeof s.evidence.$inferSelect,
  src: typeof s.historicalSources.$inferSelect | null | undefined,
  tr: TranslationMap,
): PublicEvidence {
  return {
    id: row.id,
    code: row.code,
    title: {
      th: trField(tr, "evidence", row.id, "title", "th", row.titleTh),
      en: trField(tr, "evidence", row.id, "title", "en", row.titleEn),
    },
    description: {
      th: trField(tr, "evidence", row.id, "description", "th", row.descriptionTh),
      en: trField(tr, "evidence", row.id, "description", "en", row.descriptionEn),
    },
    factType: row.factType,
    mediaKind: row.mediaKind,
    artKey: row.artKey,
    imageUrl: row.imageUrl,
    source: src ? mapSource(src) : null,
  };
}

export type MissionStatus = "locked" | "available" | "in_progress" | "completed";

/** Missions unlock in order: a mission opens when the previous one is completed. */
export async function getUnlockMap(profileId: string): Promise<Map<number, MissionStatus>> {
  const all = await db
    .select({
      id: s.missions.id,
      published: s.missions.isPublished,
      casePublished: s.cases.isPublished,
    })
    .from(s.missions)
    .innerJoin(s.cases, eq(s.cases.id, s.missions.caseId))
    .orderBy(asc(s.cases.orderIndex), asc(s.missions.orderIndex));
  const progress = await db.select().from(s.playerProgress).where(eq(s.playerProgress.profileId, profileId));
  const progMap = new Map(progress.map((p) => [p.missionId, p]));
  const map = new Map<number, MissionStatus>();
  let prevCompleted = true;
  for (const m of all) {
    if (!m.published || !m.casePublished) continue;
    const p = progMap.get(m.id);
    let status: MissionStatus = "locked";
    if (prevCompleted) {
      status = p?.status === "completed" ? "completed" : p?.status === "in_progress" ? "in_progress" : "available";
    }
    map.set(m.id, status);
    prevCompleted = status === "completed";
  }
  return map;
}

export type MissionCard = {
  id: number;
  slug: string;
  orderIndex: number;
  title: Bi;
  briefing: Bi;
  objective: Bi;
  puzzleType: string;
  xpReward: number;
  passPercent: number;
  questionCount: number;
  status: MissionStatus;
  stars: number;
  bestScore: number;
  maxScore: number;
  attempts: number;
};

export type CaseCard = {
  id: number;
  slug: string;
  orderIndex: number;
  title: Bi;
  summary: Bi;
  era: Bi;
  accent: string;
  coverImage: string | null;
  xpReward: number;
  missions: MissionCard[];
  unlocked: boolean;
  completedCount: number;
  totalCount: number;
  stars: number;
};

export async function getCasesWithProgress(profileId: string | null): Promise<CaseCard[]> {
  await ensureSeeded();
  const caseRows = await db.select().from(s.cases).where(eq(s.cases.isPublished, true)).orderBy(asc(s.cases.orderIndex));
  const missionRows = await db.select().from(s.missions).where(eq(s.missions.isPublished, true)).orderBy(asc(s.missions.caseId), asc(s.missions.orderIndex));
  const counts = await db
    .select({ missionId: s.questions.missionId, n: sql<number>`count(*)::int` })
    .from(s.questions)
    .groupBy(s.questions.missionId);
  const countMap = new Map(counts.map((r) => [r.missionId, r.n]));
  const tr = await loadTranslations();

  let unlock: Map<number, MissionStatus> | null = null;
  const progMap = new Map<number, typeof s.playerProgress.$inferSelect>();
  if (profileId) {
    unlock = await getUnlockMap(profileId);
    const prog = await db.select().from(s.playerProgress).where(eq(s.playerProgress.profileId, profileId));
    for (const p of prog) progMap.set(p.missionId, p);
  }

  // Guests see the first mission as a preview; everything else is locked.
  let guestFirst = true;
  return caseRows.map((c) => {
    const missions = missionRows
      .filter((m) => m.caseId === c.id)
      .map((m): MissionCard => {
        const p = progMap.get(m.id);
        let status: MissionStatus;
        if (unlock) status = unlock.get(m.id) ?? "locked";
        else {
          status = guestFirst ? "available" : "locked";
          guestFirst = false;
        }
        return {
          id: m.id,
          slug: m.slug,
          orderIndex: m.orderIndex,
          title: { th: trField(tr, "mission", m.id, "title", "th", m.titleTh), en: trField(tr, "mission", m.id, "title", "en", m.titleEn) },
          briefing: { th: trField(tr, "mission", m.id, "briefing", "th", m.briefingTh), en: trField(tr, "mission", m.id, "briefing", "en", m.briefingEn) },
          objective: { th: trField(tr, "mission", m.id, "objective", "th", m.objectiveTh), en: trField(tr, "mission", m.id, "objective", "en", m.objectiveEn) },
          puzzleType: m.puzzleType,
          xpReward: m.xpReward,
          passPercent: m.passPercent,
          questionCount: countMap.get(m.id) ?? 0,
          status,
          stars: p?.stars ?? 0,
          bestScore: p?.bestScore ?? 0,
          maxScore: p?.maxScore ?? 0,
          attempts: p?.attempts ?? 0,
        };
      });
    const completedCount = missions.filter((m) => m.status === "completed").length;
    return {
      id: c.id,
      slug: c.slug,
      orderIndex: c.orderIndex,
      title: { th: trField(tr, "case", c.id, "title", "th", c.titleTh), en: trField(tr, "case", c.id, "title", "en", c.titleEn) },
      summary: { th: trField(tr, "case", c.id, "summary", "th", c.summaryTh), en: trField(tr, "case", c.id, "summary", "en", c.summaryEn) },
      era: { th: trField(tr, "case", c.id, "era", "th", c.eraTh), en: trField(tr, "case", c.id, "era", "en", c.eraEn) },
      accent: c.accent,
      coverImage: c.coverImage,
      xpReward: c.xpReward,
      missions,
      unlocked: missions.some((m) => m.status !== "locked"),
      completedCount,
      totalCount: missions.length,
      stars: missions.reduce((sum, m) => sum + m.stars, 0),
    };
  });
}

export async function getCaseBySlug(slug: string, profileId: string | null): Promise<CaseCard | null> {
  const all = await getCasesWithProgress(profileId);
  return all.find((c) => c.slug === slug) ?? null;
}

export type AchievementItem = {
  id: number;
  code: string;
  title: Bi;
  description: Bi;
  icon: string;
  xp: number;
  unlocked: boolean;
  unlockedAt: Date | null;
};

export async function getAchievementsFor(profileId: string): Promise<AchievementItem[]> {
  const all = await db.select().from(s.achievements).orderBy(asc(s.achievements.id));
  // Signed-out visitors have no profile id; show every badge as locked.
  const owned = profileId ? await db.select().from(s.playerAchievements).where(eq(s.playerAchievements.profileId, profileId)) : [];
  const ownedMap = new Map(owned.map((o) => [o.achievementId, o.unlockedAt]));
  return all.map((a) => ({
    id: a.id,
    code: a.code,
    title: { th: a.titleTh, en: a.titleEn },
    description: { th: a.descriptionTh, en: a.descriptionEn },
    icon: a.icon,
    xp: a.xpReward,
    unlocked: ownedMap.has(a.id),
    unlockedAt: ownedMap.get(a.id) ?? null,
  }));
}

export async function getLeaderboard(limit = 20): Promise<Array<{ id: string; displayName: string; xp: number; level: number; missions: number; badges: number }>> {
  const rows = await db
    .select({
      id: s.profiles.id,
      displayName: s.profiles.displayName,
      xp: s.profiles.xp,
      level: s.profiles.level,
      missions: sql<number>`(select count(*)::int from player_progress pp where pp.profile_id = ${s.profiles.id} and pp.status = 'completed')`,
      badges: sql<number>`(select count(*)::int from player_achievements pa where pa.profile_id = ${s.profiles.id})`,
    })
    .from(s.profiles)
    .where(sql`${s.profiles.email} not like '%@guest.local'`)
    .orderBy(desc(s.profiles.xp), asc(s.profiles.createdAt))
    .limit(limit);
  return rows.map((r) => ({ id: r.id, displayName: r.displayName, xp: r.xp, level: r.level, missions: r.missions, badges: r.badges }));
}

export async function getEvidenceList(): Promise<Array<PublicEvidence & { caseTitle: Bi | null }>> {
  await ensureSeeded();
  const tr = await loadTranslations();
  const rows = await db
    .select({ ev: s.evidence, src: s.historicalSources, caseRow: s.cases })
    .from(s.evidence)
    .leftJoin(s.historicalSources, eq(s.historicalSources.id, s.evidence.sourceId))
    .leftJoin(s.cases, eq(s.cases.id, s.evidence.caseId))
    .orderBy(asc(s.evidence.id));
  return rows.map((r) => ({
    ...mapEvidence(r.ev, r.src, tr),
    caseTitle: r.caseRow ? { th: r.caseRow.titleTh, en: r.caseRow.titleEn } : null,
  }));
}

export async function getSources(): Promise<SourceItem[]> {
  await ensureSeeded();
  const rows = await db.select().from(s.historicalSources).orderBy(asc(s.historicalSources.id));
  return rows.map(mapSource);
}

export async function getInvestigation(profileId: string): Promise<{
  items: Array<PublicEvidence & { caseTitle: Bi | null; discovered: boolean }>;
  discovered: number;
  total: number;
}> {
  const list = await getEvidenceList();
  const completed = await db
    .select({ missionId: s.playerProgress.missionId })
    .from(s.playerProgress)
    .where(and(eq(s.playerProgress.profileId, profileId), eq(s.playerProgress.status, "completed")));
  const ids = completed.map((r) => r.missionId);
  const found = new Set<number>();
  if (ids.length) {
    const rows = await db
      .select({ evidenceId: s.questions.evidenceId })
      .from(s.questions)
      .where(and(inArray(s.questions.missionId, ids), sql`${s.questions.evidenceId} is not null`));
    for (const r of rows) if (r.evidenceId) found.add(r.evidenceId);
  }
  const items = list.map((e) => ({ ...e, discovered: found.has(e.id) }));
  return { items, discovered: items.filter((i) => i.discovered).length, total: items.length };
}

export async function getDashboard(profileId: string) {
  await ensureSeeded();
  const [profile] = await db.select().from(s.profiles).where(eq(s.profiles.id, profileId));
  const cases = await getCasesWithProgress(profileId);
  const achievements = await getAchievementsFor(profileId);
  const rankRows = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(s.profiles)
    .where(sql`${s.profiles.xp} > ${profile?.xp ?? 0} and ${s.profiles.email} not like '%@guest.local'`);
  const totalPlayers = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(s.profiles)
    .where(sql`${s.profiles.email} not like '%@guest.local'`);
  const investigation = await getInvestigation(profileId);
  const allMissions = cases.flatMap((c) => c.missions.map((m) => ({ ...m, caseSlug: c.slug, caseTitle: c.title })));
  const next = allMissions.find((m) => m.status === "in_progress") ?? allMissions.find((m) => m.status === "available") ?? null;
  return {
    profile,
    cases,
    achievements,
    rank: (rankRows[0]?.n ?? 0) + 1,
    totalPlayers: totalPlayers[0]?.n ?? 1,
    missionsCompleted: allMissions.filter((m) => m.status === "completed").length,
    totalMissions: allMissions.length,
    stars: allMissions.reduce((sum, m) => sum + m.stars, 0),
    next,
    evidenceFound: investigation.discovered,
    evidenceTotal: investigation.total,
  };
}

export async function getCertificates(profileId: string) {
  return db.select().from(s.certificates).where(eq(s.certificates.profileId, profileId)).orderBy(desc(s.certificates.issuedAt));
}

export async function verifyCertificate(code: string) {
  const rows = await db
    .select({ cert: s.certificates })
    .from(s.certificates)
    .where(eq(s.certificates.certificateCode, code.trim().toUpperCase()))
    .limit(1);
  return rows[0]?.cert ?? null;
}

// --- Admin ------------------------------------------------------------------
export async function getAdminData() {
  await ensureSeeded();
  const [caseRows, missionRows, questionRows, answerRows, evidenceRows, sourceRows, translationRows, achievementRows] = await Promise.all([
    db.select().from(s.cases).orderBy(asc(s.cases.orderIndex)),
    db.select().from(s.missions).orderBy(asc(s.missions.caseId), asc(s.missions.orderIndex)),
    db.select().from(s.questions).orderBy(asc(s.questions.missionId), asc(s.questions.orderIndex)),
    db.select().from(s.answers).orderBy(asc(s.answers.questionId), asc(s.answers.orderIndex)),
    db.select().from(s.evidence).orderBy(asc(s.evidence.id)),
    db.select().from(s.historicalSources).orderBy(asc(s.historicalSources.id)),
    db.select().from(s.contentTranslations).orderBy(desc(s.contentTranslations.updatedAt)).limit(400),
    db.select().from(s.achievements).orderBy(asc(s.achievements.id)),
  ]);
  return {
    cases: caseRows,
    missions: missionRows,
    questions: questionRows,
    answers: answerRows,
    evidence: evidenceRows,
    sources: sourceRows,
    translations: translationRows,
    achievements: achievementRows,
  };
}

export async function getAdminStats() {
  await ensureSeeded();
  const [players, sessions, completed, certs, events, missionStats] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(s.profiles),
    db.select({ n: sql<number>`count(*)::int` }).from(s.gameSessions),
    db.select({ n: sql<number>`count(*)::int` }).from(s.playerProgress).where(eq(s.playerProgress.status, "completed")),
    db.select({ n: sql<number>`count(*)::int` }).from(s.certificates),
    db.select({ eventType: s.gameEvents.eventType, n: sql<number>`count(*)::int` }).from(s.gameEvents).groupBy(s.gameEvents.eventType),
    db
      .select({
        missionId: s.playerProgress.missionId,
        attempts: sql<number>`count(*)::int`,
        avgPercent: sql<number>`round(avg(case when ${s.playerProgress.maxScore} > 0 then ${s.playerProgress.bestScore}::numeric * 100 / ${s.playerProgress.maxScore} else 0 end))::int`,
      })
      .from(s.playerProgress)
      .groupBy(s.playerProgress.missionId),
  ]);
  return {
    players: players[0]?.n ?? 0,
    sessions: sessions[0]?.n ?? 0,
    completedMissions: completed[0]?.n ?? 0,
    certificates: certs[0]?.n ?? 0,
    events: events.map((e) => ({ eventType: e.eventType, count: e.n })),
    missionStats: missionStats.map((m) => ({ missionId: m.missionId, attempts: m.attempts, avgPercent: m.avgPercent })),
  };
}
