"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Award, CheckCircle2, Loader2, Pencil, Plus, Printer, Search, Trash2, Upload, X } from "lucide-react";
import { EmptyState, ErrorState, EvidenceCard, FactBadge, PageHeader, SourceList, useApp, type EvidenceLike, type SourceLike } from "@/components/AppShell";
import { SceneView } from "@/components/scenes";
import { ADMIN_RESOURCES, ADMIN_RESOURCE_ORDER, type FieldDef } from "@/lib/admin-schema";
import type { SceneConfig } from "@/lib/content";
import { pick, type Bi } from "@/lib/format";

// ---------------------------------------------------------------------------
// Historical map explorer
// ---------------------------------------------------------------------------
export function MapView({
  scene,
  info,
  sources,
  missionUnlocked,
}: {
  scene: SceneConfig;
  info: Record<string, { text: Bi; source: string }>;
  sources: SourceLike[];
  missionUnlocked: boolean;
}) {
  const { lang, t } = useApp();
  const [selected, setSelected] = useState<string | null>("gate-inner");
  const hotspot = scene.hotspots.find((h) => h.id === selected) ?? null;
  const entry = selected ? info[selected] : null;
  const src = entry ? sources.find((s) => s.code === entry.source) : null;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="museum-card overflow-hidden p-2">
          <SceneView scene={scene} lang={lang} found={[]} onHotspot={setSelected} selected={selected} />
        </div>
        <aside className="museum-card p-5">
          <p className="text-xs uppercase tracking-wide text-gold-400">{t("map.selected")}</p>
          {hotspot ? (
            <>
              <h2 className="display-font mt-1 text-lg">{pick(hotspot.label, lang)}</h2>
              {entry && <p className="mt-3 text-sm leading-relaxed text-parchment-100">{pick(entry.text, lang)}</p>}
              {src && (
                <p className="mt-3 text-xs text-parchment-300">
                  {t("common.source")}: {src.publisher}
                  {src.year ? ` (${src.year})` : ""} · {src.code}
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-parchment-300">{t("map.clickInfo")}</p>
          )}
          <div className="gold-rule my-4" />
          <p className="text-xs text-parchment-300/80">{t("map.disclaimer")}</p>
          {missionUnlocked && (
            <Link href="/play/c2-map-investigation" className="btn-ghost mt-4 text-sm">
              {t("map.goMission")}
            </Link>
          )}
        </aside>
      </div>
      <div className="flex flex-wrap gap-2">
        {scene.hotspots.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setSelected(h.id)}
            className={`rounded-full border px-3 py-1 text-xs transition ${selected === h.id ? "border-gold-400 bg-gold-500/15 text-gold-300" : "border-gold-500/25 text-parchment-200 hover:bg-gold-500/10"}`}
          >
            {pick(h.label, lang)}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Investigation room
// ---------------------------------------------------------------------------
export function InvestigateView({ items, discovered, total }: { items: Array<EvidenceLike & { caseTitle: Bi | null; discovered: boolean }>; discovered: number; total: number }) {
  const { lang, t } = useApp();
  const [filter, setFilter] = useState<string>("all");
  const visible = items.filter((i) => filter === "all" || i.factType === filter);
  return (
    <div className="space-y-5">
      <div className="museum-panel flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-parchment-100">{t("investigate.discovered", { a: discovered, b: total })}</p>
        <div className="flex flex-wrap gap-2 text-xs">
          {["all", "fact", "inference", "legend"].map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={filter === f ? "btn-gold !px-3 !py-1" : "btn-ghost !px-3 !py-1"}>
              {f === "all" ? t("common.all") : pick({ th: { fact: "ข้อเท็จจริง", inference: "ข้อสันนิษฐาน", legend: "เรื่องเล่า" }[f] ?? f, en: f }, lang)}
            </button>
          ))}
        </div>
      </div>
      {discovered === 0 && <EmptyState text={t("investigate.noEvidence")} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((item) =>
          item.discovered ? (
            <div key={item.code}>
              {item.caseTitle && <p className="mb-1 text-xs uppercase tracking-wide text-gold-400">{pick(item.caseTitle, lang)}</p>}
              <EvidenceCard evidence={item} />
            </div>
          ) : (
            <div key={item.code} className="museum-card flex flex-col justify-center p-6 text-center opacity-70">
              <Search className="mx-auto h-7 w-7 text-parchment-300" />
              <p className="mt-2 font-semibold text-parchment-200">{t("investigate.undiscovered")}</p>
              <p className="mt-1 text-xs text-parchment-300">{t("investigate.locked")}</p>
              {item.caseTitle && <p className="mt-2 text-xs text-gold-400">{pick(item.caseTitle, lang)}</p>}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Achievements + leaderboard
// ---------------------------------------------------------------------------
export function AchievementsView({
  achievements,
  leaderboard,
  currentUserId,
}: {
  achievements: Array<{ code: string; title: Bi; description: Bi; xp: number; unlocked: boolean; unlockedAt: string | null }>;
  leaderboard: Array<{ id: string; displayName: string; xp: number; level: number; missions: number; badges: number }>;
  currentUserId: string | null;
}) {
  const { lang, t } = useApp();
  return (
    <div className="space-y-8">
      <section>
        <h2 className="display-font mb-3 text-lg text-gold-400">
          {t("achievements.badges")} ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <li key={a.code} className={`museum-card p-4 ${a.unlocked ? "border-gold-400/50" : "opacity-60"}`}>
              <div className="flex items-start gap-3">
                <Award className={`mt-0.5 h-6 w-6 shrink-0 ${a.unlocked ? "text-gold-400" : "text-parchment-300"}`} />
                <div>
                  <p className="font-semibold text-warm-white">{pick(a.title, lang)}</p>
                  <p className="mt-1 text-sm text-parchment-200">{pick(a.description, lang)}</p>
                  <p className="mt-2 text-xs text-gold-300">
                    +{a.xp} XP · {t(a.unlocked ? "achievements.unlocked" : "achievements.locked")}
                    {a.unlockedAt ? ` · ${a.unlockedAt}` : ""}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="display-font mb-3 text-lg text-gold-400">{t("achievements.leaderboard")}</h2>
        {leaderboard.length === 0 ? (
          <EmptyState text={t("achievements.empty")} />
        ) : (
          <div className="museum-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gold-500/20 text-left text-xs uppercase tracking-wide text-parchment-300">
                <tr>
                  <th className="px-4 py-3">{t("achievements.rank")}</th>
                  <th className="px-4 py-3">{t("achievements.player")}</th>
                  <th className="px-4 py-3">{t("common.level")}</th>
                  <th className="px-4 py-3">XP</th>
                  <th className="px-4 py-3">{t("achievements.missions")}</th>
                  <th className="px-4 py-3">{t("achievements.badges")}</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((p, i) => (
                  <tr key={p.id} className={`border-b border-gold-500/10 ${p.id === currentUserId ? "bg-gold-500/10" : ""}`}>
                    <td className="px-4 py-3 font-semibold text-gold-400">{i + 1}</td>
                    <td className="px-4 py-3 text-parchment-100">
                      {p.displayName} {p.id === currentUserId && <span className="badge ml-1 bg-gold-500/20 text-gold-300">{t("achievements.you")}</span>}
                    </td>
                    <td className="px-4 py-3">{p.level}</td>
                    <td className="px-4 py-3 font-semibold text-gold-300">{p.xp}</td>
                    <td className="px-4 py-3">{p.missions}</td>
                    <td className="px-4 py-3">{p.badges}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Knowledge library
// ---------------------------------------------------------------------------
export function LibraryView({
  sources,
  evidence,
  glossary,
}: {
  sources: SourceLike[];
  evidence: Array<EvidenceLike & { caseTitle: Bi | null }>;
  glossary: Array<{ term: Bi; meaning: Bi; source: string }>;
}) {
  const { lang, t } = useApp();
  const [filter, setFilter] = useState("all");
  const list = evidence.filter((e) => filter === "all" || e.factType === filter);
  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="display-font text-lg text-gold-400">{t("library.knowledge")}</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {["all", "fact", "inference", "legend"].map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={filter === f ? "btn-gold !px-3 !py-1" : "btn-ghost !px-3 !py-1"}>
                {f === "all" ? t("common.all") : f}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((e) => (
            <EvidenceCard key={e.code} evidence={e} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="display-font mb-3 text-lg text-gold-400">{t("library.glossary")}</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {glossary.map((g, i) => (
            <div key={i} className="museum-panel">
              <dt className="font-semibold text-warm-white">{pick(g.term, lang)}</dt>
              <dd className="mt-1 text-sm text-parchment-200">{pick(g.meaning, lang)}</dd>
              <dd className="mt-2 text-xs text-gold-300">{g.source}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="display-font mb-3 text-lg text-gold-400">{t("library.sources")}</h2>
        <SourceList sources={sources} />
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Certificate
// ---------------------------------------------------------------------------
type Cert = { code: string; recipientName: string; titleTh: string; titleEn: string; totalScore: number; issuedAt: string };

function CertificateFrame({ cert }: { cert: Cert }) {
  const { lang, t } = useApp();
  return (
    <div className="mx-auto max-w-3xl rounded-xl border-4 border-double border-brown-600 bg-parchment-100 p-6 text-brown-700 shadow-2xl sm:p-10">
      <p className="display-font text-center text-xs uppercase tracking-[0.3em] text-gold-600">THE LOST HISTORY</p>
      <h2 className="display-font mt-3 text-center text-2xl font-bold text-brown-700 sm:text-3xl">{t("certificate.award")}</h2>
      <p className="mt-6 text-center text-sm">{t("certificate.recipient")}</p>
      <p className="display-font mt-2 text-center text-2xl font-semibold text-burgundy-600 sm:text-3xl">{cert.recipientName}</p>
      <p className="mx-auto mt-4 max-w-xl text-center text-sm leading-relaxed">{lang === "th" ? `ได้ผ่านภารกิจสืบสวนประวัติศาสตร์ประตูท่าแพครบทั้ง 5 คดี โดยใช้หลักฐานและแหล่งอ้างอิงที่ตรวจสอบได้ (${cert.titleTh})` : `has completed all five Tha Phae Gate historical investigations using verifiable evidence and sources (${cert.titleEn})`}</p>
      <div className="mt-8 grid gap-4 border-t border-brown-600/40 pt-4 text-xs sm:grid-cols-3">
        <div>
          <p className="uppercase text-brown-600">{t("certificate.code")}</p>
          <p className="mt-1 font-mono font-semibold">{cert.code}</p>
        </div>
        <div>
          <p className="uppercase text-brown-600">{t("certificate.issued")}</p>
          <p className="mt-1 font-semibold">{cert.issuedAt}</p>
        </div>
        <div>
          <p className="uppercase text-brown-600">{t("certificate.totalScore")}</p>
          <p className="mt-1 font-semibold">{cert.totalScore}</p>
        </div>
      </div>
    </div>
  );
}

export function CertificateView({ certificates, verified, queriedCode, isLoggedIn }: { certificates: Cert[]; verified: Cert | null; queriedCode: string | null; isLoggedIn: boolean }) {
  const { t } = useApp();
  return (
    <div className="space-y-8">
      {isLoggedIn && certificates.length === 0 && <EmptyState text={`${t("certificate.none")} — ${t("certificate.completeAll")}`} />}

      {certificates.map((c) => (
        <section key={c.code} className="space-y-3">
          <CertificateFrame cert={c} />
          <div className="no-print flex justify-center">
            <button type="button" onClick={() => window.print()} className="btn-ghost">
              <Printer className="h-4 w-4" />
              {t("certificate.print")}
            </button>
          </div>
        </section>
      ))}

      <section className="no-print museum-card p-5">
        <h2 className="display-font text-lg text-gold-400">{t("certificate.verify")}</h2>
        <form method="get" action="/certificate" className="mt-3 flex flex-wrap gap-2">
          <input name="code" defaultValue={queriedCode ?? ""} placeholder={t("certificate.verifyPlaceholder")} className="input-museum max-w-xs" required />
          <button type="submit" className="btn-gold">
            {t("certificate.verifyButton")}
          </button>
        </form>
        {queriedCode && (
          <div className="mt-4">
            {verified ? (
              <>
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {t("certificate.verified")}
                </p>
                <CertificateFrame cert={verified} />
              </>
            ) : (
              <ErrorState message={t("certificate.notFound")} />
            )}
          </div>
        )}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Admin panel (schema-driven CRUD)
// ---------------------------------------------------------------------------
type Row = Record<string, unknown>;
type Stats = {
  players: number;
  sessions: number;
  completedMissions: number;
  certificates: number;
  events: Array<{ eventType: string; count: number }>;
  missionStats: Array<{ missionId: number; attempts: number; avgPercent: number }>;
};

const PARENT: Record<string, { key: string; resource: string }> = {
  missions: { key: "case_id", resource: "cases" },
  questions: { key: "mission_id", resource: "missions" },
  answers: { key: "question_id", resource: "questions" },
};
const CHILD: Record<string, { resource: string; key: string; label: string }> = {
  cases: { resource: "missions", key: "case_id", label: "admin.missions" },
  missions: { resource: "questions", key: "mission_id", label: "admin.questions" },
  questions: { resource: "answers", key: "question_id", label: "admin.options" },
};

const toColumn = (key: string) => key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());

function rowLabel(row: Row): string {
  for (const k of ["title_th", "prompt_th", "answer_text_th", "value", "code"]) {
    const v = row[k];
    if (typeof v === "string" && v) return v.length > 80 ? `${v.slice(0, 80)}…` : v;
  }
  return `#${String(row.id)}`;
}

export function AdminView({ initial, stats }: { initial: Record<string, Row[]>; stats: Stats }) {
  const { lang, t } = useApp();
  const [rows, setRows] = useState<Record<string, Row[]>>(initial);
  const [tab, setTab] = useState<string>("cases");
  const [filter, setFilter] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ id: number | null; values: Record<string, unknown> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const def = ADMIN_RESOURCES[tab];
  const parent = PARENT[tab];

  async function reload(resource: string) {
    const res = await fetch(`/api/admin/${resource}`, { cache: "no-store" });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.rows) setRows((prev) => ({ ...prev, [resource]: json.rows as Row[] }));
  }

  function startNew() {
    if (!def) return;
    const values: Record<string, unknown> = {};
    for (const f of def.fields) {
      if (f.type === "boolean") values[f.key] = f.key === "isPublished";
      else if (parent && f.key === toCamel(parent.key)) values[f.key] = filter[tab] ?? "";
      else values[f.key] = "";
    }
    setEditing({ id: null, values });
    setMessage(null);
    setError(null);
  }

  function startEdit(row: Row) {
    if (!def) return;
    const values: Record<string, unknown> = {};
    for (const f of def.fields) {
      const v = row[toColumn(f.key)];
      values[f.key] = v === null || v === undefined ? "" : v;
    }
    setEditing({ id: Number(row.id), values });
    setMessage(null);
    setError(null);
  }

  async function save() {
    if (!editing) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/${tab}`, {
      method: editing.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: editing.id, values: editing.values }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "server_error");
      return;
    }
    setEditing(null);
    setMessage(t("common.saved"));
    await reload(tab);
  }

  async function remove(id: number) {
    if (!window.confirm(t("admin.deleteConfirm"))) return;
    const res = await fetch(`/api/admin/${tab}?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage(t("common.saved"));
      await reload(tab);
    } else {
      setError("delete_failed");
    }
  }

  async function upload(field: FieldDef, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.url) setEditing((prev) => (prev ? { ...prev, values: { ...prev.values, [field.key]: json.url } } : prev));
    else setError(json.error ?? "upload_failed");
  }

  const visible = useMemo(() => {
    const list = rows[tab] ?? [];
    if (!parent || !filter[tab]) return list;
    return list.filter((r) => String(r[parent.key]) === filter[tab]);
  }, [rows, tab, parent, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {ADMIN_RESOURCE_ORDER.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTab(key);
              setEditing(null);
              setMessage(null);
              setError(null);
            }}
            className={tab === key ? "btn-gold !px-3 !py-1.5 text-sm" : "btn-ghost !px-3 !py-1.5 text-sm"}
          >
            {t(`admin.${key}`)}
          </button>
        ))}
        <button type="button" onClick={() => setTab("stats")} className={tab === "stats" ? "btn-gold !px-3 !py-1.5 text-sm" : "btn-ghost !px-3 !py-1.5 text-sm"}>
          {t("admin.stats")}
        </button>
      </div>

      {tab === "stats" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [t("admin.players"), stats.players],
              [t("admin.sessions"), stats.sessions],
              [t("admin.completed"), stats.completedMissions],
              [t("admin.certificates"), stats.certificates],
            ].map(([label, value]) => (
              <div key={String(label)} className="museum-panel">
                <p className="text-xs uppercase tracking-wide text-parchment-300">{label}</p>
                <p className="mt-1 text-2xl font-bold text-gold-400">{value}</p>
              </div>
            ))}
          </div>
          <div className="museum-card p-5">
            <h2 className="display-font text-lg text-gold-400">{t("admin.avgScore")}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {stats.missionStats.map((m) => {
                const mission = (rows.missions ?? []).find((r) => Number(r.id) === m.missionId);
                return (
                  <li key={m.missionId} className="flex flex-wrap items-center justify-between gap-2 border-b border-gold-500/10 pb-2">
                    <span className="text-parchment-100">{mission ? rowLabel(mission) : `#${m.missionId}`}</span>
                    <span className="text-parchment-300">
                      {m.attempts} {t("caseDetail.attempts")} · {m.avgPercent}%
                    </span>
                  </li>
                );
              })}
              {stats.missionStats.length === 0 && <li className="text-parchment-300">{t("common.empty")}</li>}
            </ul>
          </div>
          <div className="museum-card p-5">
            <h2 className="display-font text-lg text-gold-400">{t("admin.events")}</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {stats.events.map((e) => (
                <li key={e.eventType} className="flex justify-between border-b border-gold-500/10 pb-1">
                  <span className="text-parchment-200">{e.eventType}</span>
                  <span className="text-gold-300">{e.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {parent ? (
              <select
                className="input-museum max-w-xs"
                value={filter[tab] ?? ""}
                onChange={(e) => setFilter((prev) => ({ ...prev, [tab]: e.target.value }))}
                aria-label={t("admin.parent")}
              >
                <option value="">{t("common.all")}</option>
                {(rows[parent.resource] ?? []).map((r) => (
                  <option key={String(r.id)} value={String(r.id)}>
                    #{String(r.id)} · {rowLabel(r)}
                  </option>
                ))}
              </select>
            ) : (
              <span />
            )}
            <button type="button" onClick={startNew} className="btn-gold text-sm">
              <Plus className="h-4 w-4" />
              {t("admin.new")}
            </button>
          </div>

          {message && <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{message}</p>}
          {error && <ErrorState message={error} />}

          {editing ? (
            <div className="museum-card space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="display-font text-lg text-gold-400">{editing.id ? t("admin.editItem") : t("admin.new")}</h2>
                <button type="button" onClick={() => setEditing(null)} className="text-parchment-300 hover:text-warm-white" aria-label={t("common.close")}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {def.fields.map((f) => (
                  <div key={f.key} className={f.type === "textarea" ? "md:col-span-1" : ""}>
                    <label className="block text-sm">
                      <span className="mb-1 block text-parchment-200">
                        {pick(f.label, lang)}
                        {f.required && <span className="ml-1 text-xs text-gold-400">*</span>}
                      </span>
                      {f.type === "textarea" ? (
                        <textarea className="input-museum min-h-24" value={String(editing.values[f.key] ?? "")} onChange={(e) => setEditing((p) => (p ? { ...p, values: { ...p.values, [f.key]: e.target.value } } : p))} />
                      ) : f.type === "select" ? (
                        <select className="input-museum" value={String(editing.values[f.key] ?? "")} onChange={(e) => setEditing((p) => (p ? { ...p, values: { ...p.values, [f.key]: e.target.value } } : p))}>
                          {(f.options ?? []).map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : f.type === "boolean" ? (
                        <input type="checkbox" className="h-5 w-5 accent-amber-500" checked={Boolean(editing.values[f.key])} onChange={(e) => setEditing((p) => (p ? { ...p, values: { ...p.values, [f.key]: e.target.checked } } : p))} />
                      ) : f.type === "image" ? (
                        <span className="block space-y-2">
                          <input className="input-museum" value={String(editing.values[f.key] ?? "")} onChange={(e) => setEditing((p) => (p ? { ...p, values: { ...p.values, [f.key]: e.target.value } } : p))} placeholder="https://…" />
                          <label className="btn-ghost cursor-pointer !py-1.5 text-xs">
                            <Upload className="h-3.5 w-3.5" />
                            {t("admin.upload")}
                            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(f, file); }} />
                          </label>
                          <span className="block text-xs text-parchment-300/70">{t("admin.uploadHint")}</span>
                        </span>
                      ) : (
                        <input className="input-museum" type={f.type === "number" ? "number" : "text"} value={String(editing.values[f.key] ?? "")} onChange={(e) => setEditing((p) => (p ? { ...p, values: { ...p.values, [f.key]: e.target.value } } : p))} />
                      )}
                    </label>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={save} disabled={busy} className="btn-gold">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t("common.save")}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="btn-ghost">
                  {t("common.cancel")}
                </button>
              </div>
            </div>
          ) : visible.length === 0 ? (
            <EmptyState text={t("admin.noRows")} />
          ) : (
            <ul className="space-y-2">
              {visible.map((row) => (
                <li key={String(row.id)} className="museum-card flex flex-wrap items-center justify-between gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-parchment-100">
                      <span className="mr-2 font-mono text-xs text-gold-400">#{String(row.id)}</span>
                      {rowLabel(row)}
                    </p>
                    {typeof row.is_published === "boolean" && (
                      <span className={`badge mt-1 ${row.is_published ? "bg-emerald-500/15 text-emerald-300" : "bg-navy-700 text-parchment-300"}`}>{row.is_published ? "published" : "hidden"}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CHILD[tab] && (
                      <button
                        type="button"
                        onClick={() => {
                          setTab(CHILD[tab].resource);
                          setFilter((prev) => ({ ...prev, [CHILD[tab].resource]: String(row.id) }));
                          setEditing(null);
                        }}
                        className="btn-ghost !px-2.5 !py-1 text-xs"
                      >
                        {t(CHILD[tab].label)}
                      </button>
                    )}
                    <button type="button" onClick={() => startEdit(row)} className="btn-ghost !px-2.5 !py-1 text-xs">
                      <Pencil className="h-3.5 w-3.5" />
                      {t("common.edit")}
                    </button>
                    <button type="button" onClick={() => remove(Number(row.id))} className="btn-danger !px-2.5 !py-1 text-xs">
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("common.delete")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
