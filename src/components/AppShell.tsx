"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  Home,
  Languages,
  LayoutDashboard,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  Search,
  Settings,
  Shield,
  Star,
  Trophy,
  X,
} from "lucide-react";
import type { PublicProfile } from "@/lib/auth";
import { FACT_LABEL, MEDIA_KIND_LABEL, SOURCE_TYPE_LABEL, pick, type Bi, type Lang } from "@/lib/format";
import { t as translate } from "@/lib/i18n";

// ---------------------------------------------------------------------------
// App shell: language + auth context, navigation, footer, auth modal and the
// small presentational pieces shared by every page.
// ---------------------------------------------------------------------------

type AppCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  user: PublicProfile | null;
  refresh: () => void;
  openAuth: (mode?: "signin" | "register") => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  isGuest: boolean;
};

const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppShell");
  return v;
}

const NAV = [
  { href: "/", key: "nav.home", icon: Home },
  { href: "/dashboard", key: "nav.dashboard", icon: LayoutDashboard },
  { href: "/cases", key: "nav.cases", icon: FileText },
  { href: "/map", key: "nav.map", icon: MapIcon },
  { href: "/investigate", key: "nav.investigate", icon: Search },
  { href: "/achievements", key: "nav.achievements", icon: Trophy },
  { href: "/library", key: "nav.library", icon: BookOpen },
  { href: "/certificate", key: "nav.certificate", icon: Award },
  { href: "/settings", key: "nav.settings", icon: Settings },
];

export function AppShell({ lang, user, children }: { lang: Lang; user: PublicProfile | null; children: ReactNode }) {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<"signin" | "register" | null>(null);

  const setLang = useCallback(
    (l: Lang) => {
      document.cookie = `lh_lang=${l}; path=/; max-age=31536000; samesite=lax`;
      if (user) {
        fetch("/api/auth/profile", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ preferredLang: l }),
        }).catch(() => {});
      }
      router.refresh();
    },
    [router, user],
  );

  const value = useMemo<AppCtx>(
    () => ({
      lang,
      setLang,
      user,
      refresh: () => router.refresh(),
      openAuth: (mode = "signin") => setAuthMode(mode),
      t: (key, vars) => translate(key, lang, vars),
      isGuest: Boolean(user?.email.endsWith("@guest.local")),
    }),
    [lang, setLang, user, router],
  );

  return (
    <Ctx.Provider value={value}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <Footer />
      </div>
      {authMode && <AuthModal mode={authMode} onClose={() => setAuthMode(null)} />}
    </Ctx.Provider>
  );
}

function Navbar() {
  const { lang, setLang, user, t, openAuth } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setSigningOut(false);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="no-print sticky top-0 z-40 border-b border-gold-500/20 bg-navy-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gold-500/50 bg-navy-800 text-gold-400 transition group-hover:border-gold-400">
            <Compass className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="display-font block text-sm font-semibold tracking-widest text-gold-400 sm:text-base">THE LOST HISTORY</span>
            <span className="block text-xs text-parchment-300">{t("brand.subtitle")}</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "th" ? "en" : "th")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/30 px-2.5 py-1.5 text-xs font-medium text-parchment-200 transition hover:bg-gold-500/10"
            aria-label={t("nav.lang")}
          >
            <Languages className="h-4 w-4 text-gold-400" />
            {lang === "th" ? "EN" : "ไทย"}
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {user.role === "admin" && (
                <Link href="/admin" className="inline-flex items-center gap-1 rounded-lg border border-gold-500/30 px-2.5 py-1.5 text-xs text-gold-300 hover:bg-gold-500/10">
                  <Shield className="h-3.5 w-3.5" />
                  {t("nav.admin")}
                </Link>
              )}
              <Link href="/dashboard" className="max-w-[10rem] truncate rounded-lg bg-navy-800 px-3 py-1.5 text-xs text-parchment-100 hover:bg-navy-700">
                {user.displayName}
              </Link>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="inline-flex items-center gap-1 rounded-lg border border-gold-500/30 px-2.5 py-1.5 text-xs text-parchment-200 hover:bg-gold-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t("nav.signOut")}
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => openAuth("signin")} className="btn-gold hidden !py-1.5 text-sm sm:inline-flex">
              <LogIn className="h-4 w-4" />
              {t("nav.signIn")}
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-gold-500/30 p-2 text-parchment-100 lg:hidden"
            aria-label={t("nav.menu")}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <nav className="mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6 lg:flex">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition ${
                active ? "bg-gold-500/15 text-gold-300" : "text-parchment-200 hover:bg-navy-800 hover:text-parchment-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>

      {open && (
        <nav className="border-t border-gold-500/20 bg-navy-900 px-4 py-3 lg:hidden">
          <div className="grid gap-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                    isActive(item.href) ? "bg-gold-500/15 text-gold-300" : "text-parchment-200 hover:bg-navy-800"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t(item.key)}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gold-300">
                <Shield className="h-4 w-4" />
                {t("nav.admin")}
              </Link>
            )}
            <div className="mt-2 flex items-center gap-2 border-t border-gold-500/20 pt-3">
              {user ? (
                <>
                  <span className="flex-1 truncate text-sm text-parchment-200">{user.displayName}</span>
                  <button type="button" onClick={signOut} className="btn-ghost !py-1.5 text-sm">
                    <LogOut className="h-4 w-4" />
                    {t("nav.signOut")}
                  </button>
                </>
              ) : (
                <SignInButton className="btn-gold w-full" />
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

function SignInButton({ className }: { className?: string }) {
  const { openAuth, t } = useApp();
  return (
    <button type="button" onClick={() => openAuth("signin")} className={className ?? "btn-gold"}>
      <LogIn className="h-4 w-4" />
      {t("nav.signIn")}
    </button>
  );
}

function Footer() {
  const { t } = useApp();
  return (
    <footer className="no-print mt-12 border-t border-gold-500/20 bg-navy-950/80">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-parchment-300 sm:px-6">
        <div className="gold-rule mb-6" />
        <p className="display-font text-gold-400">THE LOST HISTORY</p>
        <p className="mt-2 max-w-3xl">{t("footer.text")}</p>
        <p className="mt-1 max-w-3xl text-xs text-parchment-300/70">{t("footer.disclaimer")}</p>
        <div className="mt-4 flex flex-wrap gap-4 text-xs">
          <Link href="/library" className="hover:text-gold-300">
            {t("nav.library")}
          </Link>
          <Link href="/cases" className="hover:text-gold-300">
            {t("nav.cases")}
          </Link>
          <Link href="/certificate" className="hover:text-gold-300">
            {t("nav.certificate")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

// --- Auth modal -------------------------------------------------------------
const AUTH_ERRORS: Record<string, string> = {
  invalid: "auth.errorInvalid",
  exists: "auth.errorExists",
  validation: "auth.errorValidation",
  rate: "auth.errorRate",
};

function AuthModal({ mode, onClose }: { mode: "signin" | "register"; onClose: () => void }) {
  const { lang, t, refresh } = useApp();
  const [m, setM] = useState(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${m === "signin" ? "login" : "register"}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, displayName: name, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "server_error");
        return;
      }
      onClose();
      refresh();
    } catch {
      setError("network");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="museum-card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <h2 className="display-font text-xl text-gold-400">{t(m === "signin" ? "auth.signInTitle" : "auth.registerTitle")}</h2>
          <button type="button" onClick={onClose} className="text-parchment-300 hover:text-warm-white" aria-label={t("common.close")}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-parchment-300">{t("auth.why")}</p>

        <form onSubmit={submit} className="mt-4 space-y-3">
          {m === "register" && (
            <label className="block text-sm">
              <span className="mb-1 block text-parchment-200">{t("auth.displayName")}</span>
              <input className="input-museum" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} />
            </label>
          )}
          <label className="block text-sm">
            <span className="mb-1 block text-parchment-200">{t("auth.email")}</span>
            <input className="input-museum" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-parchment-200">{t("auth.password")}</span>
            <input
              className="input-museum"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={m === "signin" ? "current-password" : "new-password"}
            />
            {m === "register" && <span className="mt-1 block text-xs text-parchment-300/70">{t("auth.passwordHint")}</span>}
          </label>

          {error && (
            <p className="rounded-lg border border-burgundy-500/50 bg-burgundy-700/30 px-3 py-2 text-sm text-parchment-100">
              {t(AUTH_ERRORS[error] ?? "common.error")}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn-gold w-full">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {t(m === "signin" ? "auth.signIn" : "auth.register")}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setM(m === "signin" ? "register" : "signin");
            setError(null);
          }}
          className="mt-3 w-full text-center text-sm text-gold-300 hover:underline"
        >
          {t(m === "signin" ? "auth.switchToRegister" : "auth.switchToSignIn")}
        </button>

        <div className="mt-4 rounded-lg border border-gold-500/20 bg-navy-900/70 p-3 text-xs text-parchment-300">
          <p className="font-semibold text-parchment-200">{t("auth.demoTitle")}</p>
          <p className="mt-1">{t("auth.demoNote")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setM("signin");
                setEmail("player@example.com");
                setPassword("Player@1234!");
              }}
              className="btn-ghost !px-2.5 !py-1 text-xs"
            >
              {t("auth.fillPlayer")}
            </button>
            <button
              type="button"
              onClick={() => {
                setM("signin");
                setEmail("admin@example.com");
                setPassword("Admin@1234!");
              }}
              className="btn-ghost !px-2.5 !py-1 text-xs"
            >
              {t("auth.fillAdmin")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Shared presentational pieces -------------------------------------------
export function T({ v }: { v: Bi | string | null | undefined }) {
  const { lang } = useApp();
  return <>{pick(v, lang)}</>;
}

export function PageHeader({ kicker, title, subtitle }: { kicker?: string; title: string; subtitle?: string }) {
  return (
    <header className="mb-6">
      {kicker && <p className="display-font text-xs uppercase tracking-[0.25em] text-gold-400">{kicker}</p>}
      <h1 className="display-font mt-1 text-2xl font-semibold text-warm-white sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 max-w-3xl text-parchment-200">{subtitle}</p>}
      <div className="gold-rule mt-4" />
    </header>
  );
}

export function Loading({ label }: { label?: string }) {
  const { t } = useApp();
  return (
    <div className="museum-panel flex items-center justify-center gap-3 py-12 text-parchment-200">
      <Loader2 className="h-5 w-5 animate-spin text-gold-400" />
      {label ?? t("common.loading")}
    </div>
  );
}

export function EmptyState({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="museum-panel py-10 text-center text-parchment-300">
      <p>{text}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useApp();
  return (
    <div className="rounded-xl border border-burgundy-500/50 bg-burgundy-700/20 p-5 text-parchment-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
        <div>
          <p className="font-semibold">{t("common.error")}</p>
          <p className="mt-1 text-sm text-parchment-200">{message}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-ghost mt-3 !py-1.5 text-sm">
              {t("common.retry")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SignInPrompt({ message }: { message?: string }) {
  const { t } = useApp();
  return (
    <div className="museum-panel py-10 text-center">
      <Lock className="mx-auto h-8 w-8 text-gold-400" />
      <p className="mt-3 text-parchment-200">{message ?? t("cases.needLogin")}</p>
      <div className="mt-4 flex justify-center">
        <SignInButton />
      </div>
    </div>
  );
}

const FACT_STYLE: Record<string, string> = {
  fact: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  inference: "bg-amber-500/15 text-amber-300 border border-amber-500/30",
  legend: "bg-purple-500/15 text-purple-300 border border-purple-500/30",
};

export function FactBadge({ type }: { type: string }) {
  const { lang } = useApp();
  return <span className={`badge ${FACT_STYLE[type] ?? FACT_STYLE.fact}`}>{pick(FACT_LABEL[type] ?? FACT_LABEL.fact, lang)}</span>;
}

export function MediaBadge({ kind }: { kind: string }) {
  const { lang } = useApp();
  return <span className="badge border border-gold-500/30 bg-navy-900 text-parchment-200">{pick(MEDIA_KIND_LABEL[kind] ?? { th: kind, en: kind }, lang)}</span>;
}

export function StarRow({ stars, max = 3 }: { stars: number; max?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${stars}/${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < stars ? "fill-gold-400 text-gold-400" : "text-navy-600"}`} />
      ))}
    </span>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-navy-700">
      <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-400 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

export type SourceLike = { code: string; title: string; author: string; publisher: string; url: string; year: string; type: string; notes: Bi };

export function SourceList({ sources }: { sources: SourceLike[] }) {
  const { lang, t } = useApp();
  if (!sources.length) return null;
  return (
    <ul className="space-y-2">
      {sources.map((s) => (
        <li key={s.code} className="rounded-lg border border-gold-500/20 bg-navy-900/70 p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge border border-gold-500/30 text-gold-300">{s.code}</span>
            <span className="badge bg-navy-700 text-parchment-200">{pick(SOURCE_TYPE_LABEL[s.type] ?? { th: s.type, en: s.type }, lang)}</span>
            {s.type === "encyclopedia" && <span className="badge bg-amber-500/15 text-amber-300">{t("library.secondary")}</span>}
          </div>
          <p className="mt-2 font-medium text-parchment-100">{s.title}</p>
          <p className="text-xs text-parchment-300">
            {s.author ? `${s.author} · ` : ""}
            {s.publisher}
            {s.year ? ` · ${s.year}` : ""}
          </p>
          {pick(s.notes, lang) && <p className="mt-1 text-xs text-parchment-300/80">{pick(s.notes, lang)}</p>}
          {s.url ? (
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-gold-300 hover:underline">
              {t("library.openLink")}
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <p className="mt-1 text-xs text-parchment-300/60">{t("library.noLink")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export type EvidenceLike = {
  code: string;
  title: Bi;
  description: Bi;
  factType: string;
  mediaKind: string;
  artKey: string;
  imageUrl: string | null;
  source: SourceLike | null;
};

export function EvidenceCard({ evidence, compact = false }: { evidence: EvidenceLike; compact?: boolean }) {
  const { t } = useApp();
  return (
    <article className="museum-card overflow-hidden">
      <div className="grid gap-4 p-4 sm:grid-cols-[160px_1fr]">
        <EvidenceArt artKey={evidence.artKey} imageUrl={evidence.imageUrl} alt={pick(evidence.title, "en")} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <FactBadge type={evidence.factType} />
            <MediaBadge kind={evidence.mediaKind} />
          </div>
          <h3 className="mt-2 font-semibold text-warm-white">
            <T v={evidence.title} />
          </h3>
          <p className="mt-1 text-sm text-parchment-200">
            <T v={evidence.description} />
          </p>
          {evidence.source && !compact && (
            <p className="mt-2 text-xs text-parchment-300">
              {t("common.source")}: {evidence.source.publisher}
              {evidence.source.year ? ` (${evidence.source.year})` : ""}
              {evidence.source.url ? (
                <>
                  {" · "}
                  <a href={evidence.source.url} target="_blank" rel="noopener noreferrer" className="text-gold-300 hover:underline">
                    {evidence.source.code}
                  </a>
                </>
              ) : (
                ` · ${evidence.source.code}`
              )}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

/** Built-in vector artwork for evidence items (overridden by an uploaded image). */
export function EvidenceArt({ artKey, imageUrl, alt, className }: { artKey: string; imageUrl?: string | null; alt: string; className?: string }) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={alt} className={`h-full w-full rounded-lg object-cover ${className ?? ""}`} />;
  }
  return (
    <svg viewBox="0 0 120 80" role="img" aria-label={alt} className={`h-full w-full rounded-lg ${className ?? ""}`}>
      <rect width="120" height="80" rx="6" fill="#121a30" />
      <rect x="1" y="1" width="118" height="78" rx="6" fill="none" stroke="#c9a24b" strokeOpacity="0.35" />
      {art(artKey)}
    </svg>
  );
}

function art(key: string) {
  const brick = "#9b4a36";
  const gold = "#e2c170";
  const water = "#3b6ea8";
  switch (key) {
    case "gate":
      return (
        <>
          <rect x="10" y="22" width="100" height="46" fill={brick} />
          <path d="M48 68V42a12 12 0 0 1 24 0v26z" fill="#0c1222" />
          <rect x="49" y="44" width="10" height="24" fill="#7a1f2b" />
          <rect x="61" y="44" width="10" height="24" fill="#7a1f2b" />
          <path d="M10 22h100v-5h-8v-5h-8v5h-8v-5h-8v5h-8v-5h-8v5h-8v-5h-8v5h-8v-5h-8v5h-8v-5h-8z" fill={brick} />
        </>
      );
    case "brick":
      return (
        <>
          <rect x="22" y="46" width="40" height="14" fill={brick} />
          <rect x="58" y="46" width="40" height="14" fill="#b45a42" />
          <rect x="40" y="30" width="40" height="14" fill={brick} />
          <rect x="22" y="46" width="40" height="14" fill="none" stroke={gold} strokeOpacity="0.5" />
          <rect x="40" y="30" width="40" height="14" fill="none" stroke={gold} strokeOpacity="0.5" />
        </>
      );
    case "moat":
      return (
        <>
          <rect x="10" y="18" width="100" height="16" fill={brick} />
          <path d="M8 50q10-6 20 0t20 0 20 0 20 0 20 0" fill="none" stroke={water} strokeWidth="4" />
          <path d="M8 62q10-6 20 0t20 0 20 0 20 0 20 0" fill="none" stroke={water} strokeWidth="4" strokeOpacity="0.7" />
        </>
      );
    case "map":
      return (
        <>
          <rect x="18" y="14" width="84" height="52" fill="#ecdfc0" rx="2" />
          <rect x="34" y="24" width="34" height="32" fill="none" stroke="#6b4f35" strokeWidth="2" />
          <path d="M68 24v32M34 40h34" stroke="#6b4f35" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx="68" cy="40" r="3" fill="#7a1f2b" />
          <path d="M84 20v40" stroke="#3b6ea8" strokeWidth="3" />
        </>
      );
    case "photo":
      return (
        <>
          <rect x="16" y="14" width="88" height="52" fill="#d9c59a" />
          <rect x="22" y="20" width="76" height="40" fill="#8a7a5c" />
          <rect x="30" y="34" width="60" height="26" fill="#5f5238" />
          <path d="M52 60V44a8 8 0 0 1 16 0v16z" fill="#2e2618" />
          <circle cx="92" cy="26" r="3" fill="#f6efdc" />
        </>
      );
    case "inscription":
      return (
        <>
          <rect x="44" y="10" width="32" height="60" fill="#9aa0a6" rx="2" />
          <path d="M49 20h22M49 27h22M49 34h22M49 41h22M49 48h22M49 55h22" stroke="#3d4349" strokeWidth="1.6" />
          <rect x="36" y="68" width="48" height="5" fill="#6f757b" />
        </>
      );
    case "search":
      return (
        <>
          <rect x="30" y="14" width="22" height="52" fill="#9aa0a6" rx="2" />
          <path d="M34 24h14M34 31h14M34 38h14" stroke="#3d4349" strokeWidth="1.5" />
          <circle cx="72" cy="42" r="15" fill="none" stroke={gold} strokeWidth="4" />
          <path d="M83 53l12 12" stroke={gold} strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "excavation":
      return (
        <>
          <path d="M10 30h40v10h20v10h40" fill="none" stroke="#d9c59a" strokeWidth="3" />
          <rect x="10" y="30" width="40" height="38" fill="#6b4f35" />
          <rect x="50" y="40" width="20" height="28" fill="#4f3a27" />
          <rect x="70" y="50" width="40" height="18" fill="#3a2b1d" />
          <rect x="56" y="50" width="12" height="6" fill={brick} />
        </>
      );
    case "river":
      return (
        <>
          <path d="M6 34q14-10 28 0t28 0 28 0 28 0" fill="none" stroke={water} strokeWidth="6" />
          <path d="M6 54q14-10 28 0t28 0 28 0 28 0" fill="none" stroke={water} strokeWidth="6" strokeOpacity="0.7" />
          <rect x="34" y="36" width="44" height="5" fill="#8a6a45" />
          <rect x="38" y="32" width="36" height="5" fill="#a37f2e" />
        </>
      );
    case "crown":
      return (
        <>
          <path d="M24 60l-6-28 16 12 12-20 12 20 16-12-6 28z" fill={gold} />
          <rect x="24" y="60" width="60" height="7" fill="#a37f2e" />
          <circle cx="54" cy="36" r="3" fill="#7a1f2b" />
        </>
      );
    case "earth":
      return (
        <>
          <path d="M14 62C30 20 90 20 106 62" fill="none" stroke="#a37f2e" strokeWidth="5" strokeDasharray="8 5" />
          <rect x="36" y="44" width="40" height="24" fill="none" stroke={brick} strokeWidth="3" />
        </>
      );
    case "legend":
      return (
        <>
          <circle cx="88" cy="22" r="9" fill="#f6efdc" />
          <path d="M40 66V40" stroke="#6b4f35" strokeWidth="6" />
          <circle cx="40" cy="32" r="18" fill="#2f5d46" />
          <circle cx="26" cy="40" r="10" fill="#2f5d46" />
          <circle cx="54" cy="40" r="10" fill="#2f5d46" />
        </>
      );
    case "law":
      return (
        <>
          <rect x="30" y="10" width="60" height="60" fill="#ecdfc0" rx="2" />
          <path d="M38 24h44M38 34h44M38 44h30" stroke="#6b4f35" strokeWidth="2" />
          <circle cx="76" cy="56" r="9" fill="#7a1f2b" />
          <path d="M72 56l3 3 5-6" stroke="#f6efdc" strokeWidth="2" fill="none" />
        </>
      );
    case "door":
      return (
        <>
          <rect x="36" y="12" width="24" height="56" fill="#7a1f2b" />
          <rect x="60" y="12" width="24" height="56" fill="#8c2533" />
          <circle cx="54" cy="42" r="2.5" fill={gold} />
          <circle cx="66" cy="42" r="2.5" fill={gold} />
          <path d="M36 12h48v56h-48z" fill="none" stroke={gold} strokeOpacity="0.5" />
        </>
      );
    default:
      return (
        <>
          <circle cx="60" cy="40" r="24" fill="none" stroke={gold} strokeWidth="3" />
          <path d="M60 22l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill={gold} />
        </>
      );
  }
}
