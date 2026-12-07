import crypto from "node:crypto";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import * as s from "@/db/schema";
import type { SceneConfig } from "@/lib/content";
import { levelForXp, type Bi } from "@/lib/format";
import { getUnlockMap, loadTranslations, mapEvidence, mapSource, trField, type PublicEvidence, type SourceItem } from "@/lib/queries";

// ---------------------------------------------------------------------------
// Game engine. All grading happens here on the server: the browser never
// receives is_correct, feedback or the solution for an unsolved question.
// ---------------------------------------------------------------------------

export type PublicOption = { id: number; text: Bi; groupKey: string | null; groupLabel: Bi | null };

export type PublicQuestion = {
  id: number;
  orderIndex: number;
  type: string;
  prompt: Bi;
  points: number;
  hasHint: boolean;
  /** Number of correct items (hot-spots to find, pairs, …). Not the answer itself. */
  targetCount: number;
  options: PublicOption[];
  config: Record<string, unknown>;
  evidence: PublicEvidence | null;
};

export type PublicMission = {
  id: number;
  slug: string;
  title: Bi;
  briefing: Bi;
  objective: Bi;
  puzzleType: string;
  xpReward: number;
  passPercent: number;
  caseSlug: string;
  caseTitle: Bi;
  scene: SceneConfig | null;
  questions: PublicQuestion[];
};

export type QuestionState = {
  attempts: number;
  wrong: number;
  hintUsed: boolean;
  solved: boolean;
  revealed: boolean;
  awarded: number;
  found: string[];
};

export type SessionState = { questions: Record<string, QuestionState> };

export type PublicSession = {
  id: string;
  status: string;
  score: number;
  maxScore: number;
  hintsUsed: number;
  wrongAttempts: number;
  questions: Record<string, QuestionState>;
};

export type AttemptPayload = {
  optionIds?: number[];
  pairs?: Record<string, number>;
  order?: number[];
  hotspotId?: string;
};

export type AttemptResult = {
  questionId: number;
  correct: boolean;
  solved: boolean;
  revealed: boolean;
  partial: { got: number; total: number } | null;
  feedback: Bi[];
  found: { id: string; label: Bi; clue: Bi } | null;
  attemptsLeft: number | null;
  hintUsed: boolean;
  awarded: number;
  state: QuestionState;
  explanation: Bi | null;
  evidence: PublicEvidence | null;
  sources: SourceItem[];
  correctOptionIds: number[];
  score: number;
  maxScore: number;
};

export type CompletionResult = {
  passed: boolean;
  score: number;
  maxScore: number;
  percent: number;
  stars: number;
  passPercent: number;
  xpGain: number;
  achievementXp: number;
  levelBefore: number;
  levelAfter: number;
  xpAfter: number;
  newAchievements: Array<{ code: string; title: Bi; description: Bi; icon: string; xp: number }>;
  certificate: { code: string; issuedAt: string } | null;
  nextMission: { slug: string; title: Bi; caseTitle: Bi } | null;
};

const MAX_ATTEMPTS = 3;

type OptionRow = typeof s.answers.$inferSelect;
type QuestionRow = typeof s.questions.$inferSelect;

function emptyQuestionState(): QuestionState {
  return { attempts: 0, wrong: 0, hintUsed: false, solved: false, revealed: false, awarded: 0, found: [] };
}

function normalizeState(raw: unknown, questions: Array<{ id: number }>): SessionState {
  const state: SessionState = { questions: {} };
  const src = (raw && typeof raw === "object" ? (raw as SessionState).questions : null) ?? {};
  for (const q of questions) {
    const e = src[String(q.id)] as Partial<QuestionState> | undefined;
    state.questions[String(q.id)] = {
      attempts: Number(e?.attempts ?? 0),
      wrong: Number(e?.wrong ?? 0),
      hintUsed: Boolean(e?.hintUsed),
      solved: Boolean(e?.solved),
      revealed: Boolean(e?.revealed),
      awarded: Number(e?.awarded ?? 0),
      found: Array.isArray(e?.found) ? e.found.map(String) : [],
    };
  }
  return state;
}

function multiplier(qs: QuestionState): number {
  if (qs.hintUsed) return 0.6;
  if (qs.wrong === 0) return 1;
  if (qs.wrong === 1) return 0.7;
  return 0.5;
}

function hotspotMultiplier(qs: QuestionState): number {
  return Math.max(0.4, 1 - 0.08 * qs.wrong) * (qs.hintUsed ? 0.7 : 1);
}

type Grade = {
  correct: boolean;
  partial: { got: number; total: number } | null;
  feedback: Bi[];
  correctIds: number[];
  hotspot: { id: string; isTarget: boolean; label: Bi; clue: Bi } | null;
};

function grade(type: string, opts: OptionRow[], payload: AttemptPayload): Grade {
  const byId = new Map(opts.map((o) => [o.id, o]));
  const feedback: Bi[] = [];

  if (type === "single" || type === "multi") {
    const picked = (payload.optionIds ?? []).map(Number).filter((id) => byId.has(id));
    const correctIds = opts.filter((o) => o.isCorrect).map((o) => o.id);
    for (const id of picked) {
      const o = byId.get(id)!;
      if (o.feedbackTh || o.feedbackEn) feedback.push({ th: o.feedbackTh, en: o.feedbackEn });
    }
    const set = new Set(picked);
    const correct = picked.length === correctIds.length && correctIds.every((id) => set.has(id));
    return { correct, partial: null, feedback, correctIds, hotspot: null };
  }

  if (type === "matching") {
    const groups = [...new Set(opts.map((o) => o.groupKey ?? ""))];
    let got = 0;
    for (const g of groups) {
      const chosen = byId.get(Number(payload.pairs?.[g]));
      if (chosen && (chosen.groupKey ?? "") === g) got += 1;
    }
    return { correct: got === groups.length, partial: { got, total: groups.length }, feedback, correctIds: opts.map((o) => o.id), hotspot: null };
  }

  if (type === "timeline") {
    const expected = [...opts].sort((a, b) => a.orderIndex - b.orderIndex).map((o) => o.id);
    const given = (payload.order ?? []).map(Number).filter((id) => byId.has(id));
    let got = 0;
    for (let i = 0; i < expected.length; i++) if (given[i] === expected[i]) got += 1;
    return { correct: got === expected.length, partial: { got, total: expected.length }, feedback, correctIds: expected, hotspot: null };
  }

  // hotspot
  const id = String(payload.hotspotId ?? "");
  const target = opts.find((o) => (o.groupKey ?? "") === id);
  const label: Bi = { th: target?.answerTextTh ?? id, en: target?.answerTextEn ?? id };
  const clue: Bi = { th: target?.feedbackTh ?? "", en: target?.feedbackEn ?? "" };
  const isTarget = Boolean(target?.isCorrect);
  if (target && !isTarget && (target.feedbackTh || target.feedbackEn)) feedback.push(clue);
  return { correct: isTarget, partial: null, feedback, correctIds: opts.filter((o) => o.isCorrect).map((o) => o.id), hotspot: { id, isTarget, label, clue } };
}

async function loadReveal(question: QuestionRow): Promise<{ evidence: PublicEvidence | null; sources: SourceItem[] }> {
  const tr = await loadTranslations();
  const srcRows = await db
    .select({ src: s.historicalSources })
    .from(s.questionSources)
    .innerJoin(s.historicalSources, eq(s.historicalSources.id, s.questionSources.sourceId))
    .where(eq(s.questionSources.questionId, question.id))
    .orderBy(asc(s.historicalSources.id));
  const sources = srcRows.map((r) => mapSource(r.src));
  let evidence: PublicEvidence | null = null;
  if (question.evidenceId) {
    const rows = await db
      .select({ ev: s.evidence, src: s.historicalSources })
      .from(s.evidence)
      .leftJoin(s.historicalSources, eq(s.historicalSources.id, s.evidence.sourceId))
      .where(eq(s.evidence.id, question.evidenceId));
    if (rows[0]) {
      evidence = mapEvidence(rows[0].ev, rows[0].src, tr);
      if (evidence.source && !sources.some((x) => x.code === evidence!.source!.code)) sources.push(evidence.source);
    }
  }
  return { evidence, sources };
}

function totalScore(state: SessionState, questions: Array<{ id: number; points: number }>): number {
  return questions.reduce((sum, q) => sum + (state.questions[String(q.id)]?.awarded ?? 0), 0);
}

/** Loads a mission for the player, starting or resuming a session. */
export async function loadMissionForPlayer(
  slug: string,
  profileId: string,
): Promise<{ mission: PublicMission; session: PublicSession } | { error: "not_found" | "locked" }> {
  const rows = await db
    .select({ mission: s.missions, caseRow: s.cases })
    .from(s.missions)
    .innerJoin(s.cases, eq(s.cases.id, s.missions.caseId))
    .where(eq(s.missions.slug, slug));
  const row = rows[0];
  if (!row || !row.mission.isPublished || !row.caseRow.isPublished) return { error: "not_found" };
  const { mission, caseRow } = row;

  const unlock = await getUnlockMap(profileId);
  if (unlock.get(mission.id) === "locked") return { error: "locked" };

  const questions = await db.select().from(s.questions).where(eq(s.questions.missionId, mission.id)).orderBy(asc(s.questions.orderIndex));
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);

  let [session] = await db
    .select()
    .from(s.gameSessions)
    .where(and(eq(s.gameSessions.profileId, profileId), eq(s.gameSessions.missionId, mission.id), eq(s.gameSessions.status, "in_progress")))
    .orderBy(desc(s.gameSessions.startedAt))
    .limit(1);

  if (!session) {
    const state = normalizeState({}, questions);
    // Abandon any earlier unfinished session before starting a new one.
    await db
      .update(s.gameSessions)
      .set({ status: "failed" })
      .where(and(eq(s.gameSessions.profileId, profileId), eq(s.gameSessions.missionId, mission.id), eq(s.gameSessions.status, "in_progress")));
    [session] = await db
      .insert(s.gameSessions)
      .values({ profileId, missionId: mission.id, status: "in_progress", maxScore, state })
      .returning();
    const [prog] = await db
      .select()
      .from(s.playerProgress)
      .where(and(eq(s.playerProgress.profileId, profileId), eq(s.playerProgress.missionId, mission.id)));
    if (!prog) {
      await db.insert(s.playerProgress).values({ profileId, missionId: mission.id, status: "in_progress", maxScore });
    } else if (prog.status === "available") {
      await db.update(s.playerProgress).set({ status: "in_progress" }).where(eq(s.playerProgress.id, prog.id));
    }
    await db.insert(s.gameEvents).values({ profileId, sessionId: session.id, eventType: "session_start", payload: { missionId: mission.id } });
  }

  const qIds = questions.map((q) => q.id);
  const optionRows = qIds.length
    ? await db.select().from(s.answers).where(sql`${s.answers.questionId} in (${sql.join(qIds.map((id) => sql`${id}`), sql`, `)})`).orderBy(asc(s.answers.questionId), asc(s.answers.orderIndex))
    : [];
  const tr = await loadTranslations();

  const [puzzle] = await db.select().from(s.puzzles).where(eq(s.puzzles.missionId, mission.id));
  const scene = (puzzle?.config?.scene ?? null) as SceneConfig | null;

  const evidenceIds = questions.map((q) => q.evidenceId).filter((v): v is number => typeof v === "number");
  const evRows = evidenceIds.length
    ? await db
        .select({ ev: s.evidence, src: s.historicalSources })
        .from(s.evidence)
        .leftJoin(s.historicalSources, eq(s.historicalSources.id, s.evidence.sourceId))
        .where(sql`${s.evidence.id} in (${sql.join(evidenceIds.map((id) => sql`${id}`), sql`, `)})`)
    : [];
  const evMap = new Map(evRows.map((r) => [r.ev.id, mapEvidence(r.ev, r.src, tr)]));

  const publicQuestions: PublicQuestion[] = questions.map((q) => ({
    id: q.id,
    orderIndex: q.orderIndex,
    type: q.questionType,
    prompt: { th: trField(tr, "question", q.id, "prompt", "th", q.promptTh), en: trField(tr, "question", q.id, "prompt", "en", q.promptEn) },
    points: q.points,
    hasHint: Boolean(q.hintTh || q.hintEn),
    targetCount: optionRows.filter((o) => o.questionId === q.id && o.isCorrect).length,
    options: optionRows
      .filter((o) => o.questionId === q.id)
      .map((o) => ({
        id: o.id,
        text: { th: trField(tr, "answer", o.id, "text", "th", o.answerTextTh), en: trField(tr, "answer", o.id, "text", "en", o.answerTextEn) },
        groupKey: o.groupKey,
        groupLabel: o.groupLabelTh || o.groupLabelEn ? { th: o.groupLabelTh ?? "", en: o.groupLabelEn ?? "" } : null,
      })),
    config: (q.config ?? {}) as Record<string, unknown>,
    evidence: q.evidenceId ? evMap.get(q.evidenceId) ?? null : null,
  }));

  const state = normalizeState(session.state, questions);
  return {
    mission: {
      id: mission.id,
      slug: mission.slug,
      title: { th: trField(tr, "mission", mission.id, "title", "th", mission.titleTh), en: trField(tr, "mission", mission.id, "title", "en", mission.titleEn) },
      briefing: { th: trField(tr, "mission", mission.id, "briefing", "th", mission.briefingTh), en: trField(tr, "mission", mission.id, "briefing", "en", mission.briefingEn) },
      objective: { th: trField(tr, "mission", mission.id, "objective", "th", mission.objectiveTh), en: trField(tr, "mission", mission.id, "objective", "en", mission.objectiveEn) },
      puzzleType: mission.puzzleType,
      xpReward: mission.xpReward,
      passPercent: mission.passPercent,
      caseSlug: caseRow.slug,
      caseTitle: { th: caseRow.titleTh, en: caseRow.titleEn },
      scene,
      questions: publicQuestions,
    },
    session: {
      id: session.id,
      status: session.status,
      score: session.score,
      maxScore: session.maxScore || maxScore,
      hintsUsed: session.hintsUsed,
      wrongAttempts: session.wrongAttempts,
      questions: state.questions,
    },
  };
}

/** Grades one attempt, updates the session and returns feedback. */
export async function submitAttempt(
  profileId: string,
  sessionId: string,
  questionId: number,
  payload: AttemptPayload,
): Promise<AttemptResult | { error: string }> {
  const [session] = await db
    .select()
    .from(s.gameSessions)
    .where(and(eq(s.gameSessions.id, sessionId), eq(s.gameSessions.profileId, profileId)));
  if (!session) return { error: "session_not_found" };
  if (session.status !== "in_progress") return { error: "session_closed" };

  const allQuestions = await db.select().from(s.questions).where(eq(s.questions.missionId, session.missionId)).orderBy(asc(s.questions.orderIndex));
  const question = allQuestions.find((q) => q.id === questionId);
  if (!question) return { error: "question_not_found" };

  const options = await db.select().from(s.answers).where(eq(s.answers.questionId, question.id)).orderBy(asc(s.answers.orderIndex));
  const state = normalizeState(session.state, allQuestions);
  const qs = state.questions[String(question.id)];
  const isHotspot = question.questionType === "hotspot";
  const score = totalScore(state, allQuestions);
  const maxScore = allQuestions.reduce((sum, q) => sum + q.points, 0);

  const finish = async (found: AttemptResult["found"]): Promise<AttemptResult> => {
    const done = qs.solved || qs.revealed;
    const reveal = done ? await loadReveal(question) : { evidence: null, sources: [] };
    await db
      .update(s.gameSessions)
      .set({
        state,
        score: totalScore(state, allQuestions),
        maxScore,
        wrongAttempts: session.wrongAttempts + (qs.wrong - (normalizeState(session.state, allQuestions).questions[String(question.id)]?.wrong ?? 0)),
      })
      .where(eq(s.gameSessions.id, session.id));
    return {
      questionId: question.id,
      correct: qs.solved,
      solved: qs.solved,
      revealed: qs.revealed,
      partial: null,
      feedback: [],
      found,
      attemptsLeft: isHotspot ? null : Math.max(0, MAX_ATTEMPTS - qs.attempts),
      hintUsed: qs.hintUsed,
      awarded: qs.awarded,
      state: qs,
      explanation: done ? { th: question.explanationTh, en: question.explanationEn } : null,
      evidence: reveal.evidence,
      sources: reveal.sources,
      correctOptionIds: done ? options.filter((o) => o.isCorrect).map((o) => o.id) : [],
      score: totalScore(state, allQuestions),
      maxScore,
    };
  };

  // Already finished: return the stored outcome without re-grading.
  if (qs.solved || qs.revealed) return finish(null);

  const result = grade(question.questionType, options, payload);

  if (isHotspot) {
    const spot = result.hotspot!;
    if (!spot.isTarget) {
      qs.wrong += 1;
      qs.attempts += 1;
      await db.insert(s.gameEvents).values({
        profileId,
        sessionId: session.id,
        eventType: "hotspot_miss",
        payload: { questionId: question.id, hotspotId: spot.id },
      });
      await db
        .update(s.gameSessions)
        .set({ state, score, maxScore, wrongAttempts: session.wrongAttempts + 1 })
        .where(eq(s.gameSessions.id, session.id));
      return {
        questionId: question.id,
        correct: false,
        solved: false,
        revealed: false,
        partial: null,
        feedback: result.feedback,
        found: null,
        attemptsLeft: null,
        hintUsed: qs.hintUsed,
        awarded: qs.awarded,
        state: qs,
        explanation: null,
        evidence: null,
        sources: [],
        correctOptionIds: [],
        score,
        maxScore,
      };
    }
    const already = qs.found.includes(spot.id);
    if (!already) {
      qs.found.push(spot.id);
      qs.attempts += 1;
      const totalTargets = Math.max(1, result.correctIds.length);
      qs.awarded = Math.round(question.points * (qs.found.length / totalTargets) * hotspotMultiplier(qs));
      qs.solved = qs.found.length >= totalTargets;
      await db.insert(s.gameEvents).values({
        profileId,
        sessionId: session.id,
        eventType: "hotspot_found",
        payload: { questionId: question.id, hotspotId: spot.id },
      });
    }
    return finish({ id: spot.id, label: spot.label, clue: spot.clue });
  }

  // single / multi / matching / timeline
  qs.attempts += 1;
  let partial = result.partial;
  if (result.correct) {
    qs.solved = true;
    qs.awarded = Math.round(question.points * multiplier(qs));
  } else {
    qs.wrong += 1;
    if (qs.attempts >= MAX_ATTEMPTS) {
      qs.revealed = true;
      qs.awarded = 0;
    }
  }
  await db.insert(s.gameEvents).values({
    profileId,
    sessionId: session.id,
    eventType: result.correct ? "answer_correct" : "answer_wrong",
    payload: { questionId: question.id, type: question.questionType, attempt: qs.attempts },
  });

  const done = qs.solved || qs.revealed;
  const reveal = done ? await loadReveal(question) : { evidence: null, sources: [] };
  await db
    .update(s.gameSessions)
    .set({
      state,
      score: totalScore(state, allQuestions),
      maxScore,
      wrongAttempts: session.wrongAttempts + (result.correct ? 0 : 1),
    })
    .where(eq(s.gameSessions.id, session.id));

  return {
    questionId: question.id,
    correct: result.correct,
    solved: qs.solved,
    revealed: qs.revealed,
    partial,
    feedback: result.feedback,
    found: null,
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - qs.attempts),
    hintUsed: qs.hintUsed,
    awarded: qs.awarded,
    state: qs,
    explanation: done ? { th: question.explanationTh, en: question.explanationEn } : null,
    evidence: reveal.evidence,
    sources: reveal.sources,
    correctOptionIds: done ? result.correctIds : [],
    score: totalScore(state, allQuestions),
    maxScore,
  };
}

/** Reveals a hint. Using a hint reduces the points available for that question. */
export async function requestHint(
  profileId: string,
  sessionId: string,
  questionId: number,
): Promise<{ hint: Bi; state: QuestionState; alreadyUsed: boolean } | { error: string }> {
  const [session] = await db
    .select()
    .from(s.gameSessions)
    .where(and(eq(s.gameSessions.id, sessionId), eq(s.gameSessions.profileId, profileId)));
  if (!session || session.status !== "in_progress") return { error: "session_closed" };
  const allQuestions = await db.select().from(s.questions).where(eq(s.questions.missionId, session.missionId));
  const question = allQuestions.find((q) => q.id === questionId);
  if (!question) return { error: "question_not_found" };
  if (!question.hintTh && !question.hintEn) return { error: "no_hint" };
  const state = normalizeState(session.state, allQuestions);
  const qs = state.questions[String(question.id)];
  const alreadyUsed = qs.hintUsed;
  if (!alreadyUsed) {
    qs.hintUsed = true;
    await db
      .update(s.gameSessions)
      .set({ state, hintsUsed: session.hintsUsed + 1 })
      .where(eq(s.gameSessions.id, session.id));
    await db.insert(s.gameEvents).values({ profileId, sessionId: session.id, eventType: "hint_used", payload: { questionId } });
  }
  return { hint: { th: question.hintTh, en: question.hintEn }, state: qs, alreadyUsed };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function evaluateAchievements(
  tx: Tx,
  profileId: string,
  level: number,
): Promise<Array<{ code: string; title: Bi; description: Bi; icon: string; xp: number }>> {
  const all = await tx.select().from(s.achievements).orderBy(asc(s.achievements.id));
  const owned = await tx.select().from(s.playerAchievements).where(eq(s.playerAchievements.profileId, profileId));
  const ownedIds = new Set(owned.map((o) => o.achievementId));
  const progress = await tx.select().from(s.playerProgress).where(eq(s.playerProgress.profileId, profileId));
  const completedIds = new Set(progress.filter((p) => p.status === "completed").map((p) => p.missionId));
  const missionsAll = await tx
    .select({ id: s.missions.id, caseSlug: s.cases.slug })
    .from(s.missions)
    .innerJoin(s.cases, eq(s.cases.id, s.missions.caseId))
    .where(and(eq(s.missions.isPublished, true), eq(s.cases.isPublished, true)));
  const caseMissions = new Map<string, number[]>();
  for (const m of missionsAll) {
    const list = caseMissions.get(m.caseSlug) ?? [];
    list.push(m.id);
    caseMissions.set(m.caseSlug, list);
  }
  const perfect = progress.some((p) => p.status === "completed" && p.maxScore > 0 && p.bestScore >= p.maxScore);
  const noHintRows = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(s.gameSessions)
    .where(and(eq(s.gameSessions.profileId, profileId), eq(s.gameSessions.status, "completed"), eq(s.gameSessions.hintsUsed, 0)));
  const noHint = (noHintRows[0]?.n ?? 0) > 0;
  const spotRows = await tx
    .select({ n: sql<number>`count(*)::int` })
    .from(s.gameEvents)
    .where(and(eq(s.gameEvents.profileId, profileId), eq(s.gameEvents.eventType, "hotspot_found")));
  const hotspots = spotRows[0]?.n ?? 0;

  const unlocked: Array<{ code: string; title: Bi; description: Bi; icon: string; xp: number }> = [];
  for (const a of all) {
    if (ownedIds.has(a.id)) continue;
    const value = Number(a.conditionValue);
    let ok = false;
    if (a.conditionType === "missions_completed") ok = completedIds.size >= value;
    else if (a.conditionType === "all_cases") ok = missionsAll.length > 0 && missionsAll.every((m) => completedIds.has(m.id));
    else if (a.conditionType === "case_completed") ok = (caseMissions.get(a.conditionValue) ?? []).every((id) => completedIds.has(id)) && (caseMissions.get(a.conditionValue)?.length ?? 0) > 0;
    else if (a.conditionType === "perfect_mission") ok = perfect;
    else if (a.conditionType === "no_hint_mission") ok = noHint;
    else if (a.conditionType === "level") ok = level >= value;
    else if (a.conditionType === "hotspots_found") ok = hotspots >= value;
    if (!ok) continue;
    await tx.insert(s.playerAchievements).values({ profileId, achievementId: a.id });
    unlocked.push({
      code: a.code,
      title: { th: a.titleTh, en: a.titleEn },
      description: { th: a.descriptionTh, en: a.descriptionEn },
      icon: a.icon,
      xp: a.xpReward,
    });
  }
  return unlocked;
}

/** Closes a session: scores it, awards XP, unlocks achievements and certificates. */
export async function completeSession(profileId: string, sessionId: string): Promise<CompletionResult | { error: string }> {
  const [session] = await db
    .select()
    .from(s.gameSessions)
    .where(and(eq(s.gameSessions.id, sessionId), eq(s.gameSessions.profileId, profileId)));
  if (!session) return { error: "session_not_found" };
  if (session.status !== "in_progress") return { error: "session_closed" };

  const questions = await db.select().from(s.questions).where(eq(s.questions.missionId, session.missionId)).orderBy(asc(s.questions.orderIndex));
  const state = normalizeState(session.state, questions);
  const pending = questions.filter((q) => {
    const st = state.questions[String(q.id)];
    return !st.solved && !st.revealed;
  });
  if (pending.length) return { error: "incomplete" };

  const [mission] = await db.select().from(s.missions).where(eq(s.missions.id, session.missionId));
  const [profile] = await db.select().from(s.profiles).where(eq(s.profiles.id, profileId));
  if (!mission || !profile) return { error: "not_found" };

  const score = totalScore(state, questions);
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
  const percent = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const passed = percent >= mission.passPercent;
  const stars = !passed ? 0 : percent >= 90 ? 3 : percent >= 70 ? 2 : 1;
  const now = new Date();

  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(s.playerProgress)
      .where(and(eq(s.playerProgress.profileId, profileId), eq(s.playerProgress.missionId, mission.id)));
    const wasCompleted = existing?.status === "completed";

    let xpGain = 0;
    if (passed) {
      if (!wasCompleted) xpGain = Math.round(mission.xpReward * (0.5 + 0.5 * (percent / 100)));
      else if (existing && score > existing.bestScore) xpGain = Math.round(mission.xpReward * ((score - existing.bestScore) / maxScore));
    }

    if (!existing) {
      await tx.insert(s.playerProgress).values({
        profileId,
        missionId: mission.id,
        status: passed ? "completed" : "in_progress",
        bestScore: passed ? score : 0,
        maxScore,
        stars,
        attempts: 1,
        completedAt: passed ? now : null,
      });
    } else {
      await tx
        .update(s.playerProgress)
        .set({
          status: passed ? "completed" : existing.status,
          bestScore: passed ? Math.max(existing.bestScore, score) : existing.bestScore,
          maxScore,
          stars: passed ? Math.max(existing.stars, stars) : existing.stars,
          attempts: existing.attempts + 1,
          completedAt: passed ? existing.completedAt ?? now : existing.completedAt,
        })
        .where(eq(s.playerProgress.id, existing.id));
    }

    await tx
      .update(s.gameSessions)
      .set({ status: passed ? "completed" : "failed", completedAt: now, score, maxScore, state })
      .where(eq(s.gameSessions.id, session.id));

    const levelBefore = profile.level;
    let xp = profile.xp + xpGain;
    let level = levelForXp(xp);
    const newAchievements = await evaluateAchievements(tx, profileId, level);
    const achievementXp = newAchievements.reduce((sum, a) => sum + a.xp, 0);
    xp += achievementXp;
    level = levelForXp(xp);

    // Certificate when every published mission is completed.
    let certificate: CompletionResult["certificate"] = null;
    const allMissions = await tx
      .select({ id: s.missions.id })
      .from(s.missions)
      .innerJoin(s.cases, eq(s.cases.id, s.missions.caseId))
      .where(and(eq(s.missions.isPublished, true), eq(s.cases.isPublished, true)));
    const doneRows = await tx
      .select({ missionId: s.playerProgress.missionId, bestScore: s.playerProgress.bestScore })
      .from(s.playerProgress)
      .where(and(eq(s.playerProgress.profileId, profileId), eq(s.playerProgress.status, "completed")));
    const doneIds = new Set(doneRows.map((r) => r.missionId));
    if (passed && allMissions.length > 0 && allMissions.every((m) => doneIds.has(m.id))) {
      const [existingCert] = await tx.select().from(s.certificates).where(eq(s.certificates.profileId, profileId));
      if (existingCert) {
        certificate = { code: existingCert.certificateCode, issuedAt: existingCert.issuedAt.toISOString() };
      } else {
        const code = `LH-${now.getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
        const [cert] = await tx
          .insert(s.certificates)
          .values({
            profileId,
            certificateCode: code,
            recipientName: profile.displayName,
            titleTh: "ผู้พิทักษ์มรดกประตูท่าแพ",
            titleEn: "Guardian of Tha Phae Gate Heritage",
            totalScore: doneRows.reduce((sum, r) => sum + r.bestScore, 0),
          })
          .returning();
        certificate = { code: cert.certificateCode, issuedAt: cert.issuedAt.toISOString() };
        await tx.insert(s.gameEvents).values({ profileId, sessionId: session.id, eventType: "certificate_issued", payload: { code } });
      }
    }

    await tx.update(s.profiles).set({ xp, level, updatedAt: now }).where(eq(s.profiles.id, profileId));
    await tx.insert(s.gameEvents).values({
      profileId,
      sessionId: session.id,
      eventType: "mission_complete",
      payload: { missionId: mission.id, score, maxScore, percent, stars, passed, xpGain },
    });
    for (const a of newAchievements) {
      await tx.insert(s.gameEvents).values({ profileId, sessionId: session.id, eventType: "achievement_unlocked", payload: { code: a.code } });
    }

    // Next suggested mission
    const ordered = await tx
      .select({ id: s.missions.id, slug: s.missions.slug, titleTh: s.missions.titleTh, titleEn: s.missions.titleEn, caseTh: s.cases.titleTh, caseEn: s.cases.titleEn })
      .from(s.missions)
      .innerJoin(s.cases, eq(s.cases.id, s.missions.caseId))
      .where(and(eq(s.missions.isPublished, true), eq(s.cases.isPublished, true)))
      .orderBy(asc(s.cases.orderIndex), asc(s.missions.orderIndex));
    const next = ordered.find((m) => !doneIds.has(m.id)) ?? null;

    return {
      passed,
      score,
      maxScore,
      percent,
      stars,
      passPercent: mission.passPercent,
      xpGain,
      achievementXp,
      levelBefore,
      levelAfter: level,
      xpAfter: xp,
      newAchievements,
      certificate,
      nextMission: next ? { slug: next.slug, title: { th: next.titleTh, en: next.titleEn }, caseTitle: { th: next.caseTh, en: next.caseEn } } : null,
    } satisfies CompletionResult;
  });

  return result;
}
