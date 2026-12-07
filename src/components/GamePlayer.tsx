"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, Award, CheckCircle2, ChevronDown, ChevronUp, HelpCircle, Lightbulb, Loader2, RotateCcw, Sparkles, XCircle, ZoomIn, ZoomOut } from "lucide-react";
import { ErrorState, EvidenceCard, Loading, ProgressBar, SignInPrompt, SourceList, StarRow, useApp } from "@/components/AppShell";
import { SceneView } from "@/components/scenes";
import type { SceneConfig } from "@/lib/content";
import { pick, type Bi } from "@/lib/format";
import type { AttemptResult, CompletionResult, PublicMission, PublicQuestion, PublicSession, QuestionState } from "@/lib/game";

type Data = { mission: PublicMission; session: PublicSession };

const EMPTY_STATE: QuestionState = { attempts: 0, wrong: 0, hintUsed: false, solved: false, revealed: false, awarded: 0, found: [] };

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && arr.every((v, i) => v === items[i])) arr.push(arr.shift() as T);
  return arr;
}

async function fetchMission(slug: string): Promise<{ data: Data; error: null } | { data: null; error: string }> {
  try {
    const res = await fetch(`/api/game/load?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json) return { data: null, error: json?.error ?? "server_error" };
    return { data: json as Data, error: null };
  } catch {
    return { data: null, error: "network" };
  }
}

export default function GamePlayer({ slug }: { slug: string }) {
  const { lang, t, refresh, isGuest } = useApp();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [summary, setSummary] = useState<CompletionResult | null>(null);
  const [finishing, setFinishing] = useState(false);

  const applyLoaded = useCallback((res: { data: Data; error: null } | { data: null; error: string }) => {
    if (res.error !== null) {
      setError(res.error);
      if (res.error !== "network") setData(null);
      setLoading(false);
      return;
    }
    const d = res.data;
    setData(d);
    const first = d.mission.questions.findIndex((q) => {
      const st = d.session.questions[String(q.id)];
      return !st?.solved && !st?.revealed;
    });
    setIndex(first === -1 ? Math.max(0, d.mission.questions.length - 1) : first);
    setStarted(first === -1);
    setLoading(false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSummary(null);
    setStarted(false);
    setIndex(0);
    applyLoaded(await fetchMission(slug));
  }, [slug, applyLoaded]);

  useEffect(() => {
    let active = true;
    void fetchMission(slug).then((res) => {
      if (active) applyLoaded(res);
    });
    return () => {
      active = false;
    };
  }, [slug, applyLoaded]);

  const attempt = useCallback(
    async (questionId: number, payload: Record<string, unknown>): Promise<AttemptResult | null> => {
      if (!data) return null;
      const res = await fetch("/api/game/attempt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: data.session.id, questionId, ...payload }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) return null;
      setData((prev) =>
        prev
          ? { ...prev, session: { ...prev.session, score: json.score, questions: { ...prev.session.questions, [String(questionId)]: json.state } } }
          : prev,
      );
      return json as AttemptResult;
    },
    [data],
  );

  const requestHint = useCallback(
    async (questionId: number): Promise<Bi | null> => {
      if (!data) return null;
      const res = await fetch("/api/game/hint", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: data.session.id, questionId }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) return null;
      setData((prev) =>
        prev
          ? {
              ...prev,
              session: {
                ...prev.session,
                hintsUsed: prev.session.hintsUsed + (json.alreadyUsed ? 0 : 1),
                questions: { ...prev.session.questions, [String(questionId)]: json.state },
              },
            }
          : prev,
      );
      return json.hint as Bi;
    },
    [data],
  );

  async function finish() {
    if (!data) return;
    setFinishing(true);
    const res = await fetch("/api/game/complete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: data.session.id }),
    });
    const json = await res.json().catch(() => null);
    setFinishing(false);
    if (!res.ok || !json) {
      setError(json?.error ?? "server_error");
      return;
    }
    setSummary(json as CompletionResult);
    refresh();
  }

  if (loading) return <Loading />;
  if (error || !data) {
    if (error === "unauthorized") return <SignInPrompt />;
    return (
      <ErrorState
        message={error === "locked" ? t("play.locked") : error === "not_found" ? t("common.notFound") : t("common.error")}
        onRetry={error === "network" || error === "server_error" ? load : undefined}
      />
    );
  }

  const { mission, session } = data;
  const stateOf = (q: PublicQuestion): QuestionState => session.questions[String(q.id)] ?? EMPTY_STATE;
  const doneCount = mission.questions.filter((q) => {
    const s = stateOf(q);
    return s.solved || s.revealed;
  }).length;
  const current = mission.questions[index];

  if (summary) return <Summary mission={mission} summary={summary} onReplay={load} />;

  if (!started) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/cases" className="text-sm text-gold-300 hover:underline">
          ← {t("play.exit")}
        </Link>
        <div className="museum-card p-6 sm:p-8">
          <p className="display-font text-xs uppercase tracking-[0.25em] text-gold-400">{pick(mission.caseTitle, lang)}</p>
          <h1 className="display-font mt-2 text-2xl font-semibold sm:text-3xl">{pick(mission.title, lang)}</h1>
          <div className="gold-rule my-5" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.briefing")}</h2>
          <p className="mt-2 leading-relaxed text-parchment-100">{pick(mission.briefing, lang)}</p>
          <h2 className="mt-5 text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.objective")}</h2>
          <p className="mt-2 text-parchment-200">{pick(mission.objective, lang)}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm text-parchment-300">
            <span className="badge border border-gold-500/30">
              {mission.questions.length} {t("play.question")}
            </span>
            <span className="badge border border-gold-500/30">
              {t("caseDetail.pass")} {mission.passPercent}%
            </span>
            <span className="badge border border-gold-500/30">
              {mission.xpReward} {t("common.xp")}
            </span>
          </div>
          {isGuest && <p className="mt-4 rounded-lg border border-gold-500/30 bg-gold-500/10 p-3 text-sm text-parchment-100">{t("play.guestBanner")}</p>}
          <button type="button" onClick={() => setStarted(true)} className="btn-gold mt-6 w-full sm:w-auto">
            {t("play.start")}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="display-font text-xs uppercase tracking-[0.2em] text-gold-400">{pick(mission.caseTitle, lang)}</p>
          <h1 className="display-font text-lg font-semibold sm:text-xl">{pick(mission.title, lang)}</h1>
        </div>
        <Link href="/cases" className="text-sm text-parchment-300 hover:text-gold-300">
          {t("play.exit")}
        </Link>
      </div>

      <div className="museum-panel !p-3">
        <div className="mb-2 flex items-center justify-between text-xs text-parchment-300">
          <span>
            {t("play.progress")} {doneCount}/{mission.questions.length}
          </span>
          <span>
            {t("play.score")} {session.score}/{session.maxScore}
          </span>
        </div>
        <ProgressBar value={doneCount} max={mission.questions.length} />
        <div className="mt-2 flex gap-1">
          {mission.questions.map((q, i) => {
            const s = stateOf(q);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${t("play.question")} ${i + 1}`}
                className={`h-2 flex-1 rounded-full transition ${
                  s.solved ? "bg-emerald-400" : s.revealed ? "bg-amber-400" : i === index ? "bg-gold-400" : "bg-navy-600"
                }`}
              />
            );
          })}
        </div>
      </div>

      {current && (
        <QuestionView
          key={current.id}
          question={current}
          state={stateOf(current)}
          scene={mission.scene}
          number={index + 1}
          total={mission.questions.length}
          onAttempt={attempt}
          onHint={requestHint}
          onNext={() => setIndex((i) => Math.min(mission.questions.length - 1, i + 1))}
          onFinish={finish}
          finishing={finishing}
          isLast={index === mission.questions.length - 1}
        />
      )}
    </div>
  );
}

type QuestionProps = {
  question: PublicQuestion;
  state: QuestionState;
  scene: SceneConfig | null;
  number: number;
  total: number;
  onAttempt: (questionId: number, payload: Record<string, unknown>) => Promise<AttemptResult | null>;
  onHint: (questionId: number) => Promise<Bi | null>;
  onNext: () => void;
  onFinish: () => void;
  finishing: boolean;
  isLast: boolean;
};

function QuestionView({ question, state, scene, number, total, onAttempt, onHint, onNext, onFinish, finishing, isLast }: QuestionProps) {
  const { lang, t } = useApp();
  const done = state.solved || state.revealed;
  const isHotspot = question.type === "hotspot";
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [hintText, setHintText] = useState<Bi | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [pairs, setPairs] = useState<Record<string, number>>({});
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const [clues, setClues] = useState<Array<{ id: string; label: Bi; clue: Bi }>>([]);
  const [zoom, setZoom] = useState(1);

  const optionById = useMemo(() => new Map(question.options.map((o) => [o.id, o])), [question.options]);
  const groups = useMemo(() => {
    const map = new Map<string, Bi>();
    for (const o of question.options) if (o.groupKey && o.groupLabel && !map.has(o.groupKey)) map.set(o.groupKey, o.groupLabel);
    return [...map.entries()].map(([key, label]) => ({ key, label }));
  }, [question.options]);
  const shuffledRight = useMemo(() => seededShuffle(question.options, question.id), [question.options, question.id]);
  const [order, setOrder] = useState<number[]>(() => seededShuffle(question.options, question.id + 7).map((o) => o.id));

  // Resuming: fetch the stored reveal for an already finished question.
  useEffect(() => {
    if (!done || result) return;
    void (async () => {
      const r = await onAttempt(question.id, {});
      if (r) setResult(r);
    })();
  }, [done, result, onAttempt, question.id]);

  // Resuming: rebuild the clue cards for hot-spots already found.
  useEffect(() => {
    if (!isHotspot || !state.found.length || clues.length) return;
    void (async () => {
      for (const id of state.found) {
        const r = await onAttempt(question.id, { hotspotId: id });
        if (r?.found) setClues((prev) => (prev.some((c) => c.id === r.found!.id) ? prev : [...prev, r.found!]));
      }
    })();
  }, [isHotspot, state.found, clues.length, onAttempt, question.id]);

  async function submit(payload: Record<string, unknown>) {
    setBusy(true);
    setFlash(null);
    const r = await onAttempt(question.id, payload);
    setBusy(false);
    if (!r) {
      setFlash(t("common.error"));
      return;
    }
    setResult(r);
  }

  async function clickHotspot(id: string) {
    if (busy || done) return;
    setBusy(true);
    setFlash(null);
    const r = await onAttempt(question.id, { hotspotId: id });
    setBusy(false);
    if (!r) {
      setFlash(t("common.error"));
      return;
    }
    setResult(r);
    if (r.found) setClues((prev) => (prev.some((c) => c.id === r.found!.id) ? prev : [...prev, r.found!]));
    else if (r.feedback.length) setFlash(pick(r.feedback[0], lang));
  }

  async function askHint() {
    const h = await onHint(question.id);
    if (h) setHintText(h);
  }

  function toggle(id: number) {
    if (done) return;
    setSelected((prev) =>
      question.type === "multi" ? (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]) : [id],
    );
  }

  function move(i: number, dir: number) {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  const document = question.config.document as { title: Bi; lines: Bi[]; note: Bi } | undefined;
  const correctIds = result?.correctOptionIds ?? [];
  const foundIds = state.found;
  const partial = result?.partial;

  return (
    <section className="museum-card p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-parchment-300">
        <span>
          {t("play.question")} {number}/{total}
        </span>
        <span>
          {t("play.pointsFor")} {question.points}
        </span>
      </div>
      <h2 className="mt-2 text-lg font-semibold leading-relaxed text-warm-white sm:text-xl">{pick(question.prompt, lang)}</h2>
      {question.type === "multi" && <p className="mt-1 text-sm text-gold-300">{t("play.selectAll")}</p>}

      {document && (
        <div className="mt-4 rounded-lg border border-brown-600 bg-parchment-200 p-4 text-brown-700 shadow-inner">
          <p className="text-xs font-semibold uppercase tracking-wide text-brown-600">{pick(document.title, lang)}</p>
          <div className="mt-2 space-y-1 font-serif text-lg">
            {document.lines.map((line, i) => (
              <p key={i}>{pick(line, lang)}</p>
            ))}
          </div>
          <p className="mt-3 text-xs text-brown-600">{pick(document.note, lang)}</p>
        </div>
      )}

      {/* Hot-spot scene */}
      {isHotspot && scene && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-parchment-300">
            <span>{t("play.sceneHelp")}</span>
            <span className="flex items-center gap-1">
              <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} className="rounded border border-gold-500/30 p-1 hover:bg-gold-500/10" aria-label={t("play.zoomOut")}>
                <ZoomOut className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setZoom((z) => Math.min(2.5, z + 0.5))} className="rounded border border-gold-500/30 p-1 hover:bg-gold-500/10" aria-label={t("play.zoomIn")}>
                <ZoomIn className="h-4 w-4" />
              </button>
            </span>
          </div>
          <div className="overflow-auto rounded-lg border border-gold-500/25 bg-navy-950">
            <div style={{ width: `${zoom * 100}%` }}>
              <SceneView scene={scene} lang={lang} found={foundIds} onHotspot={clickHotspot} disabled={done || busy} hint={state.hintUsed} />
            </div>
          </div>
          <p className="text-xs text-parchment-300/80">
            {t(scene.kind === "wall" ? "play.disclaimerIllustration" : scene.kind === "map" ? "play.disclaimerMap" : "play.disclaimerCompare")}
          </p>
          <p className="text-sm text-parchment-200">
            {t("play.found")}: {foundIds.length}/{question.targetCount}
            {foundIds.length < question.targetCount && ` · ${t("play.remaining", { n: question.targetCount - foundIds.length })}`}
          </p>
          {clues.length > 0 && (
            <ul className="space-y-2">
              {clues.map((c) => (
                <li key={c.id} className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
                  <p className="font-semibold text-emerald-300">
                    {t("play.clue")}: {pick(c.label, lang)}
                  </p>
                  <p className="mt-1 text-parchment-100">{pick(c.clue, lang)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Single / multi */}
      {(question.type === "single" || question.type === "multi") && (
        <ul className="mt-4 space-y-2">
          {question.options.map((o) => {
            const checked = selected.includes(o.id);
            const isCorrect = done && correctIds.includes(o.id);
            const isWrong = done && checked && !isCorrect;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={done || busy}
                  onClick={() => toggle(o.id)}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                    isCorrect
                      ? "border-emerald-400 bg-emerald-500/10"
                      : isWrong
                        ? "border-burgundy-500 bg-burgundy-700/20"
                        : checked
                          ? "border-gold-400 bg-gold-500/10"
                          : "border-gold-500/25 hover:border-gold-500/50"
                  }`}
                >
                  <span className="flex items-start gap-3">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${question.type === "multi" ? "rounded" : "rounded-full"} ${checked ? "border-gold-400" : "border-parchment-300/50"}`}>
                      {checked && <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />}
                    </span>
                    <span className="text-parchment-100">{pick(o.text, lang)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Matching / classifying */}
      {question.type === "matching" && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs text-parchment-300">{t("play.matchHelp")}</p>
            <ul className="space-y-2">
              {groups.map((g) => {
                const chosen = pairs[g.key];
                const isCorrectPair = done && chosen !== undefined && optionById.get(chosen)?.groupKey === g.key;
                return (
                  <li key={g.key}>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => setActiveLeft(g.key)}
                      className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                        isCorrectPair
                          ? "border-emerald-400 bg-emerald-500/10"
                          : activeLeft === g.key
                            ? "border-gold-400 bg-gold-500/10"
                            : "border-gold-500/25 hover:border-gold-500/50"
                      }`}
                    >
                      <span className="block text-sm text-parchment-100">{pick(g.label, lang)}</span>
                      {chosen !== undefined && (
                        <span className="mt-1 block text-xs text-gold-300">→ {pick(optionById.get(chosen)?.text, lang)}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs text-parchment-300">{t("play.pairsSelected", { n: Object.keys(pairs).length })}</p>
            <ul className="space-y-2">
              {shuffledRight.map((o) => {
                const usedBy = Object.entries(pairs).find(([, id]) => id === o.id)?.[0];
                const usedLabel = usedBy ? groups.find((g) => g.key === usedBy)?.label : undefined;
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      disabled={done || !activeLeft}
                      onClick={() => {
                        if (!activeLeft) return;
                        setPairs((prev) => ({ ...prev, [activeLeft]: o.id }));
                        setActiveLeft(null);
                      }}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition ${
                        usedBy ? "border-gold-400/60 bg-gold-500/10" : "border-gold-500/25 hover:border-gold-500/50 disabled:opacity-60"
                      }`}
                    >
                      <span className="text-parchment-100">{pick(o.text, lang)}</span>
                      {usedLabel && <span className="mt-1 block text-xs text-gold-300">← {pick(usedLabel, lang)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Timeline */}
      {question.type === "timeline" && (
        <div className="mt-4">
          <p className="mb-2 text-xs text-parchment-300">{t("play.timelineHelp")}</p>
          <ol className="space-y-2">
            {order.map((id, i) => {
              const o = optionById.get(id);
              if (!o) return null;
              const inPlace = done && correctIds[i] === id;
              return (
                <li
                  key={id}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${inPlace ? "border-emerald-400 bg-emerald-500/10" : "border-gold-500/25 bg-navy-900/60"}`}
                >
                  <span className="w-6 text-center font-semibold text-gold-400">{i + 1}</span>
                  <span className="flex-1 text-sm text-parchment-100">{pick(o.text, lang)}</span>
                  <button type="button" onClick={() => move(i, -1)} disabled={done || i === 0} className="rounded border border-gold-500/30 p-1 disabled:opacity-30" aria-label="up">
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={done || i === order.length - 1} className="rounded border border-gold-500/30 p-1 disabled:opacity-30" aria-label="down">
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Feedback banners */}
      {flash && <p className="mt-4 rounded-lg border border-gold-500/30 bg-navy-900/80 px-3 py-2 text-sm text-parchment-100">{flash}</p>}

      {result && !done && !isHotspot && (
        <div className="mt-4 rounded-lg border border-burgundy-500/60 bg-burgundy-700/25 p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold text-parchment-100">
            <XCircle className="h-4 w-4 text-burgundy-500" />
            {t("play.wrong")}
            {partial && ` · ${t("play.correctCount", { got: partial.got, total: partial.total })}`}
          </p>
          {result.feedback.map((f, i) => (
            <p key={i} className="mt-1 text-parchment-200">
              {pick(f, lang)}
            </p>
          ))}
          {result.attemptsLeft !== null && <p className="mt-1 text-xs text-parchment-300">{t("play.attemptsLeft", { n: result.attemptsLeft })}</p>}
        </div>
      )}

      {result?.solved && (
        <div className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            {t("play.correct")} · +{result.awarded} {t("common.points")}
          </p>
        </div>
      )}

      {result?.revealed && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
          <p className="flex items-center gap-2 font-semibold">
            <HelpCircle className="h-4 w-4" />
            {t("play.answerRevealed")}
          </p>
        </div>
      )}

      {/* Actions */}
      {!done && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!isHotspot && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (question.type === "matching") {
                  if (Object.keys(pairs).length < groups.length) return setFlash(t("play.needAll"));
                  void submit({ pairs });
                } else if (question.type === "timeline") {
                  void submit({ order });
                } else {
                  if (!selected.length) return setFlash(t("play.needAll"));
                  void submit({ optionIds: selected });
                }
              }}
              className="btn-gold"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {t("play.submit")}
            </button>
          )}
          {question.hasHint && !hintText && !state.hintUsed && (
            <button type="button" onClick={askHint} className="btn-ghost text-sm">
              <Lightbulb className="h-4 w-4 text-gold-400" />
              {t("play.hint")}
            </button>
          )}
          {question.hasHint && !hintText && !state.hintUsed && <span className="text-xs text-parchment-300/70">{t("play.hintCost")}</span>}
        </div>
      )}

      {(hintText || state.hintUsed) && !done && (
        <div className="mt-4 rounded-lg border border-gold-500/40 bg-gold-500/10 p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold text-gold-300">
            <Lightbulb className="h-4 w-4" />
            {t("play.hintUsed")}
          </p>
          {hintText && <p className="mt-1 text-parchment-100">{pick(hintText, lang)}</p>}
        </div>
      )}

      {/* Reveal */}
      {done && result && (
        <div className="mt-5 space-y-4">
          {result.explanation && (
            <div className="museum-panel">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.explanation")}</h3>
              <p className="mt-2 leading-relaxed text-parchment-100">{pick(result.explanation, lang)}</p>
            </div>
          )}
          {result.evidence && (
            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.evidence")}</h3>
              <EvidenceCard evidence={result.evidence} />
            </div>
          )}
          {result.sources.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.sources")}</h3>
              <SourceList sources={result.sources} />
            </div>
          )}
          <div className="flex justify-end">
            <button type="button" onClick={isLast ? onFinish : onNext} disabled={finishing} className="btn-gold">
              {finishing && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLast ? t("play.finish") : t("play.next")}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Summary({ mission, summary, onReplay }: { mission: PublicMission; summary: CompletionResult; onReplay: () => void }) {
  const { lang, t } = useApp();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="museum-card p-6 text-center sm:p-8">
        <p className="display-font text-xs uppercase tracking-[0.25em] text-gold-400">{pick(mission.title, lang)}</p>
        <h1 className="display-font mt-2 text-2xl font-semibold sm:text-3xl">{t(summary.passed ? "play.passed" : "play.failed")}</h1>
        <div className="mt-4 flex justify-center">
          <StarRow stars={summary.stars} />
        </div>
        <p className="mt-4 text-3xl font-bold text-gold-400">
          {summary.score}/{summary.maxScore}
        </p>
        <p className="text-parchment-300">
          {summary.percent}% · {t("caseDetail.pass")} {summary.passPercent}%
        </p>
        <div className="mx-auto mt-5 max-w-sm">
          <ProgressBar value={summary.score} max={summary.maxScore} />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
          <span className="badge border border-gold-500/40 bg-gold-500/10 text-gold-300">
            +{summary.xpGain + summary.achievementXp} {t("common.xp")}
          </span>
          {summary.levelAfter > summary.levelBefore && (
            <span className="badge border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t("play.levelUp")} {summary.levelBefore} → {summary.levelAfter}
            </span>
          )}
        </div>

        {summary.newAchievements.length > 0 && (
          <div className="mt-6 text-left">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gold-300">{t("play.newBadges")}</h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {summary.newAchievements.map((a) => (
                <li key={a.code} className="flex items-start gap-3 rounded-lg border border-gold-500/30 bg-navy-900/70 p-3">
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <div>
                    <p className="font-semibold text-parchment-100">{pick(a.title, lang)}</p>
                    <p className="text-xs text-parchment-300">{pick(a.description, lang)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {summary.certificate && (
          <Link href="/certificate" className="mt-6 inline-flex items-center gap-2 rounded-lg border border-gold-400 bg-gold-500/15 px-4 py-3 text-sm font-semibold text-gold-300 hover:bg-gold-500/25">
            <Award className="h-5 w-5" />
            {t("play.certificate")} · {summary.certificate.code}
          </Link>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {summary.passed && summary.nextMission && (
            <Link href={`/play/${summary.nextMission.slug}`} className="btn-gold">
              {t("play.nextMission")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <button type="button" onClick={onReplay} className="btn-ghost">
            <RotateCcw className="h-4 w-4" />
            {t("play.replay")}
          </button>
          <Link href="/cases" className="btn-ghost">
            {t("play.backToCase")}
          </Link>
        </div>
        {summary.nextMission && (
          <p className="mt-4 text-xs text-parchment-300">
            {t("play.nextMission")}: {pick(summary.nextMission.caseTitle, lang)} — {pick(summary.nextMission.title, lang)}
          </p>
        )}
      </div>
    </div>
  );
}
