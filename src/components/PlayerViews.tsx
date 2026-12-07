"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Award, Download, Loader2, Lock, Play, Shield, Star, User } from "lucide-react";
import { PageHeader, ProgressBar, SignInPrompt, StarRow, useApp } from "@/components/AppShell";
import { levelProgress, pick, PUZZLE_TYPE_LABEL, rankTitle, type Bi, type Lang } from "@/lib/format";
import type { CaseCard, MissionCard, MissionStatus } from "@/lib/queries";

const STATUS_STYLE: Record<MissionStatus, string> = {
  locked: "border-navy-600 bg-navy-900/60 text-parchment-300",
  available: "border-gold-500/40 bg-gold-500/10 text-gold-300",
  in_progress: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  completed: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
};

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
export type DashboardProps = {
  name: string;
  xp: number;
  level: number;
  rank: number;
  totalPlayers: number;
  missionsCompleted: number;
  totalMissions: number;
  stars: number;
  evidenceFound: number;
  evidenceTotal: number;
  cases: CaseCard[];
  badges: Array<{ code: string; title: Bi; description: Bi; xp: number; unlocked: boolean }>;
  next: { slug: string; title: Bi; caseTitle: Bi; status: MissionStatus } | null;
  hasCertificate: boolean;
};

export function DashboardView(p: DashboardProps) {
  const { lang, t } = useApp();
  const lp = levelProgress(p.xp);
  return (
    <div className="space-y-6">
      <PageHeader kicker="THE LOST HISTORY" title={`${t("dashboard.welcome")}, ${p.name}`} subtitle={pick(rankTitle(p.level), lang)} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="museum-panel">
          <p className="text-xs uppercase tracking-wide text-parchment-300">{t("dashboard.rank")}</p>
          <p className="mt-1 text-2xl font-bold text-gold-400">
            #{p.rank} <span className="text-sm font-normal text-parchment-300">{t("dashboard.of")} {p.totalPlayers}</span>
          </p>
        </div>
        <div className="museum-panel">
          <p className="text-xs uppercase tracking-wide text-parchment-300">{t("dashboard.missionsDone")}</p>
          <p className="mt-1 text-2xl font-bold text-gold-400">
            {p.missionsCompleted}/{p.totalMissions}
          </p>
        </div>
        <div className="museum-panel">
          <p className="text-xs uppercase tracking-wide text-parchment-300">{t("dashboard.stars")}</p>
          <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-gold-400">
            <Star className="h-5 w-5 fill-gold-400" />
            {p.stars}
          </p>
        </div>
        <div className="museum-panel">
          <p className="text-xs uppercase tracking-wide text-parchment-300">{t("dashboard.evidence")}</p>
          <p className="mt-1 text-2xl font-bold text-gold-400">
            {p.evidenceFound}/{p.evidenceTotal}
          </p>
        </div>
      </div>

      <div className="museum-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold text-warm-white">
            {t("dashboard.level")} {p.level} · {p.xp} XP
          </p>
          <p className="text-sm text-parchment-300">
            {lp.nextAt === null ? t("dashboard.maxLevel") : t("dashboard.xpToNext", { n: lp.nextAt - p.xp })}
          </p>
        </div>
        <div className="mt-3">
          <ProgressBar value={lp.intoLevel} max={lp.needed || 1} />
        </div>
      </div>

      <div className="museum-card p-5">
        <h2 className="display-font text-lg text-gold-400">{t("dashboard.nextMission")}</h2>
        {p.next ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-parchment-300">{pick(p.next.caseTitle, lang)}</p>
              <p className="text-lg font-semibold text-warm-white">{pick(p.next.title, lang)}</p>
            </div>
            <Link href={`/play/${p.next.slug}`} className="btn-gold">
              <Play className="h-4 w-4" />
              {t(p.next.status === "in_progress" ? "dashboard.continue" : "cases.start")}
            </Link>
          </div>
        ) : p.hasCertificate ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-parchment-100">{t("dashboard.allDone")}</p>
            <Link href="/certificate" className="btn-gold">
              <Award className="h-4 w-4" />
              {t("dashboard.viewCertificate")}
            </Link>
          </div>
        ) : (
          <p className="mt-3 text-parchment-300">{t("dashboard.noNext")}</p>
        )}
      </div>

      <div className="museum-card p-5">
        <h2 className="display-font text-lg text-gold-400">{t("dashboard.caseProgress")}</h2>
        <ul className="mt-4 space-y-4">
          {p.cases.map((c, i) => (
            <li key={c.id}>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                <Link href="/cases" className="font-medium text-parchment-100 hover:text-gold-300">
                  {t("cases.caseNumber")} {String(i + 1).padStart(2, "0")} · {pick(c.title, lang)}
                </Link>
                <span className="flex items-center gap-2 text-parchment-300">
                  <StarRow stars={c.stars} max={c.totalCount * 3} />
                  {c.completedCount}/{c.totalCount}
                </span>
              </div>
              <ProgressBar value={c.completedCount} max={c.totalCount} />
            </li>
          ))}
        </ul>
      </div>

      <div className="museum-card p-5">
        <h2 className="display-font text-lg text-gold-400">{t("dashboard.recentBadges")}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {p.badges.map((b) => (
            <li key={b.code} className={`rounded-lg border p-3 ${b.unlocked ? "border-gold-500/40 bg-gold-500/10" : "border-navy-600 bg-navy-900/50 opacity-60"}`}>
              <div className="flex items-center gap-2">
                <Award className={`h-4 w-4 ${b.unlocked ? "text-gold-400" : "text-parchment-300"}`} />
                <p className="font-semibold text-parchment-100">{pick(b.title, lang)}</p>
              </div>
              <p className="mt-1 text-xs text-parchment-300">{pick(b.description, lang)}</p>
              <p className="mt-1 text-xs text-gold-300">+{b.xp} XP</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Case files
// ---------------------------------------------------------------------------
function MissionRow({ mission }: { mission: MissionCard }) {
  const { lang, t } = useApp();
  const locked = mission.status === "locked";
  return (
    <li className={`rounded-lg border p-4 ${locked ? "border-navy-600 bg-navy-900/40" : "border-gold-500/25 bg-navy-900/60"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`badge border ${STATUS_STYLE[mission.status]}`}>{t(`cases.${mission.status}`)}</span>
            <span className="badge border border-gold-500/20 text-parchment-300">{pick(PUZZLE_TYPE_LABEL[mission.puzzleType] ?? { th: mission.puzzleType, en: mission.puzzleType }, lang)}</span>
            <span className="text-xs text-parchment-300">
              {mission.questionCount} {t("caseDetail.questions")} · {mission.xpReward} XP
            </span>
          </div>
          <h4 className="mt-2 font-semibold text-warm-white">{pick(mission.title, lang)}</h4>
          <p className="mt-1 text-sm text-parchment-200">{pick(mission.objective, lang)}</p>
          {mission.status === "completed" && (
            <p className="mt-2 flex items-center gap-2 text-xs text-parchment-300">
              <StarRow stars={mission.stars} />
              {t("caseDetail.best")} {mission.bestScore}/{mission.maxScore}
            </p>
          )}
        </div>
        {locked ? (
          <span className="inline-flex items-center gap-1 text-sm text-parchment-300">
            <Lock className="h-4 w-4" />
            {t("caseDetail.lockedHint")}
          </span>
        ) : (
          <Link href={`/play/${mission.slug}`} className={mission.status === "completed" ? "btn-ghost" : "btn-gold"}>
            <Play className="h-4 w-4" />
            {t(mission.status === "completed" ? "cases.review" : mission.status === "in_progress" ? "cases.continue" : "cases.start")}
          </Link>
        )}
      </div>
    </li>
  );
}

export function CasesView({ cases, isLoggedIn, preview = false }: { cases: CaseCard[]; isLoggedIn: boolean; preview?: boolean }) {
  const { lang, t } = useApp();

  if (preview) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cases.map((c, i) => (
          <Link key={c.id} href="/cases" className="museum-card group block p-5 transition hover:border-gold-400/60">
            <p className="display-font text-xs tracking-[0.25em] text-gold-400">
              {t("cases.caseNumber")} {String(i + 1).padStart(2, "0")}
            </p>
            <h3 className="display-font mt-2 text-lg font-semibold text-warm-white group-hover:text-gold-300">{pick(c.title, lang)}</h3>
            <p className="mt-1 text-xs text-gold-300/80">{pick(c.era, lang)}</p>
            <p className="mt-3 line-clamp-4 text-sm text-parchment-200">{pick(c.summary, lang)}</p>
            <p className="mt-4 text-xs text-parchment-300">
              {c.totalCount} {t("cases.missions")}
            </p>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!isLoggedIn && <p className="rounded-lg border border-gold-500/30 bg-gold-500/10 p-3 text-sm text-parchment-100">{t("cases.guestNote")}</p>}
      {cases.map((c, i) => (
        <section key={c.id} className="museum-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="display-font text-xs tracking-[0.25em] text-gold-400">
                {t("cases.caseNumber")} {String(i + 1).padStart(2, "0")}
              </p>
              <h2 className="display-font mt-1 text-xl font-semibold sm:text-2xl">{pick(c.title, lang)}</h2>
              <p className="mt-1 text-xs text-gold-300/80">{pick(c.era, lang)}</p>
            </div>
            <div className="text-right">
              <span className={`badge border ${c.unlocked ? STATUS_STYLE[c.completedCount === c.totalCount ? "completed" : "available"] : STATUS_STYLE.locked}`}>
                {t(c.unlocked ? (c.completedCount === c.totalCount ? "cases.completed" : "cases.available") : "cases.locked")}
              </span>
              <p className="mt-2 text-xs text-parchment-300">
                {c.completedCount}/{c.totalCount} {t("cases.missions")}
              </p>
            </div>
          </div>
          <p className="mt-3 text-parchment-200">{pick(c.summary, lang)}</p>
          <div className="mt-3">
            <ProgressBar value={c.completedCount} max={c.totalCount} />
          </div>
          <ul className="mt-4 space-y-3">
            {c.missions.map((m) => (
              <MissionRow key={m.id} mission={m} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
export function SettingsView({ email, displayName, role, memberSince, isGuest }: { email: string; displayName: string; role: string; memberSince: string; isGuest: boolean }) {
  const { lang, setLang, t, refresh } = useApp();
  const [name, setName] = useState(displayName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    const payload: Record<string, string> = { displayName: name, preferredLang: lang };
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }
    const res = await fetch("/api/auth/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(json.error === "invalid_password" ? t("auth.errorInvalid") : json.error === "validation" ? t("auth.errorValidation") : t("common.error"));
      return;
    }
    setMessage(t("common.saved"));
    setCurrentPassword("");
    setNewPassword("");
    refresh();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader kicker="THE LOST HISTORY" title={t("settings.title")} />

      <form onSubmit={save} className="museum-card space-y-4 p-5 sm:p-6">
        <h2 className="display-font text-lg text-gold-400">{t("settings.profile")}</h2>
        <label className="block text-sm">
          <span className="mb-1 block text-parchment-200">{t("settings.displayName")}</span>
          <input className="input-museum" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={40} required />
        </label>
        <div className="text-sm">
          <span className="mb-1 block text-parchment-200">{t("settings.language")}</span>
          <div className="flex gap-2">
            {(["th", "en"] as Lang[]).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} className={lang === l ? "btn-gold !py-1.5" : "btn-ghost !py-1.5"}>
                {l === "th" ? "ไทย" : "English"}
              </button>
            ))}
          </div>
        </div>

        {!isGuest && (
          <>
            <div className="gold-rule" />
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gold-300">{t("settings.changePassword")}</h3>
            <label className="block text-sm">
              <span className="mb-1 block text-parchment-200">{t("settings.currentPassword")}</span>
              <input className="input-museum" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-parchment-200">{t("settings.newPassword")}</span>
              <input className="input-museum" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" minLength={8} />
              <span className="mt-1 block text-xs text-parchment-300/70">{t("auth.passwordHint")}</span>
            </label>
          </>
        )}

        {message && <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p>}
        {error && <p className="rounded-lg border border-burgundy-500/50 bg-burgundy-700/30 px-3 py-2 text-sm text-parchment-100">{error}</p>}
        <button type="submit" disabled={busy} className="btn-gold">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("settings.save")}
        </button>
      </form>

      <div className="museum-card space-y-3 p-5 sm:p-6">
        <h2 className="display-font text-lg text-gold-400">{t("settings.account")}</h2>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-parchment-300">{t("auth.email")}</dt>
            <dd className="flex items-center gap-1 text-parchment-100">
              <User className="h-3.5 w-3.5 text-gold-400" />
              {isGuest ? t("common.demo") : email}
            </dd>
          </div>
          <div>
            <dt className="text-parchment-300">{t("settings.role")}</dt>
            <dd className="flex items-center gap-1 text-parchment-100">
              <Shield className="h-3.5 w-3.5 text-gold-400" />
              {role}
            </dd>
          </div>
          <div>
            <dt className="text-parchment-300">{t("settings.memberSince")}</dt>
            <dd className="text-parchment-100">{memberSince}</dd>
          </div>
        </dl>
        <p className="text-xs text-parchment-300/80">{t("settings.securityText")}</p>
        <a href="/api/auth/export" download className="btn-ghost text-sm">
          <Download className="h-4 w-4" />
          {t("settings.export")}
        </a>
        <p className="text-xs text-parchment-300/70">{t("settings.exportText")}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Guest gate: lets a visitor try the first mission without registering.
// ---------------------------------------------------------------------------
export function GuestGate({ slug }: { slug: string }) {
  const { lang, t, refresh } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function playAsGuest() {
    setBusy(true);
    const res = await fetch("/api/auth/guest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang }) });
    setBusy(false);
    if (res.ok) {
      refresh();
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <SignInPrompt message={t("cases.needLogin")} />
      <div className="museum-panel text-center">
        <p className="text-sm text-parchment-200">{t("cases.guestNote")}</p>
        <button type="button" onClick={playAsGuest} disabled={busy} className="btn-ghost mt-4">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          <Play className="h-4 w-4" />
          {lang === "th" ? "เล่นแบบผู้เยี่ยมชม" : "Play as guest"}
        </button>
        <p className="mt-2 text-xs text-parchment-300/70">/play/{slug}</p>
      </div>
    </div>
  );
}
