import Link from "next/link";
import { ArrowRight, Compass, Search, Award } from "lucide-react";
import { FactBadge, SourceList } from "@/components/AppShell";
import { CasesView } from "@/components/PlayerViews";
import { getCurrentUser, getLang } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { getCasesWithProgress, getSources } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const lang = await getLang();
  const user = await getCurrentUser();
  const [cases, sources] = await Promise.all([getCasesWithProgress(user?.id ?? null), getSources()]);

  const steps = [
    { icon: Compass, title: t("home.how1Title", lang), text: t("home.how1Text", lang) },
    { icon: Search, title: t("home.how2Title", lang), text: t("home.how2Text", lang) },
    { icon: Award, title: t("home.how3Title", lang), text: t("home.how3Text", lang) },
  ];

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="display-font text-xs uppercase tracking-[0.3em] text-gold-400">{t("home.heroTag", lang)}</p>
          <h1 className="display-font mt-3 text-3xl font-bold leading-tight text-warm-white sm:text-5xl">{t("home.heroTitle", lang)}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-parchment-200 sm:text-lg">{t("home.heroSub", lang)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={user ? "/play/c1-hidden-objects" : "/cases"} className="btn-gold">
              {t(user ? "home.ctaStart" : "home.ctaCases", lang)}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={user ? "/dashboard" : "/cases"} className="btn-ghost">
              {t(user ? "home.ctaDashboard" : "home.ctaCases", lang)}
            </Link>
          </div>
        </div>

        <figure className="museum-card overflow-hidden p-3">
          <svg viewBox="0 0 600 400" role="img" aria-label={t("home.heroTitle", lang)} className="h-auto w-full rounded-lg">
            <defs>
              <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#070b16" />
                <stop offset="0.65" stopColor="#1a2542" />
                <stop offset="1" stopColor="#4a2c33" />
              </linearGradient>
              <pattern id="hero-bricks" width="30" height="15" patternUnits="userSpaceOnUse">
                <rect width="30" height="15" fill="#8f4a36" />
                <path d="M0 7.5h30M0 15h30M15 0v7.5M0 7.5V15M30 7.5V15" stroke="#5e2f22" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect width="600" height="400" fill="url(#hero-sky)" />
            {[
              [60, 50],
              [150, 90],
              [260, 40],
              [380, 70],
              [520, 110],
              [450, 30],
              [90, 140],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.6" fill="#f6efdc" opacity="0.8" />
            ))}
            <circle cx="480" cy="80" r="46" fill="#f6efdc" opacity="0.08" />
            <circle cx="480" cy="80" r="26" fill="#f6efdc" opacity="0.9" />
            <path d="M0 230 L90 160 L170 200 L290 130 L400 190 L500 150 L600 200 L600 260 L0 260 Z" fill="#141d33" />
            <rect x="60" y="150" width="480" height="170" fill="url(#hero-bricks)" />
            {Array.from({ length: 16 }).map((_, i) => (
              <rect key={i} x={60 + i * 30} y="138" width="18" height="14" fill="#8f4a36" />
            ))}
            <rect x="258" y="186" width="84" height="134" fill="#0c1222" />
            <rect x="262" y="190" width="37" height="130" fill="#7a1f2b" />
            <rect x="301" y="190" width="37" height="130" fill="#8c2533" />
            <circle cx="292" cy="256" r="3" fill="#e2c170" />
            <circle cx="308" cy="256" r="3" fill="#e2c170" />
            <rect x="0" y="320" width="600" height="80" fill="#12233b" />
            <path d="M0 340q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#6d9fd0" strokeWidth="2" fill="none" opacity="0.4" />
            <path d="M262 330h76" stroke="#e2c170" strokeWidth="2" opacity="0.35" />
          </svg>
          <figcaption className="mt-2 px-1 text-xs text-parchment-300/80">{t("home.imageNote", lang)}</figcaption>
        </figure>
      </section>

      <section>
        <h2 className="display-font text-2xl text-gold-400">{t("home.howTitle", lang)}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="museum-card p-5">
                <Icon className="h-7 w-7 text-gold-400" />
                <h3 className="mt-3 font-semibold text-warm-white">{s.title}</h3>
                <p className="mt-1 text-sm text-parchment-200">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="display-font text-2xl text-gold-400">{t("home.casesTitle", lang)}</h2>
            <p className="mt-1 text-parchment-200">{t("home.casesSub", lang)}</p>
          </div>
          <Link href="/cases" className="text-sm text-gold-300 hover:underline">
            {t("home.viewAll", lang)} →
          </Link>
        </div>
        <div className="mt-4">
          <CasesView cases={cases} isLoggedIn={Boolean(user)} preview />
        </div>
      </section>

      <section className="museum-card p-6">
        <h2 className="display-font text-2xl text-gold-400">{t("home.accuracyTitle", lang)}</h2>
        <p className="mt-3 max-w-4xl leading-relaxed text-parchment-100">{t("home.accuracyText", lang)}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="museum-panel">
            <FactBadge type="fact" />
            <p className="mt-2 text-sm text-parchment-200">{t("home.factText", lang)}</p>
          </div>
          <div className="museum-panel">
            <FactBadge type="inference" />
            <p className="mt-2 text-sm text-parchment-200">{t("home.inferenceText", lang)}</p>
          </div>
          <div className="museum-panel">
            <FactBadge type="legend" />
            <p className="mt-2 text-sm text-parchment-200">{t("home.legendText", lang)}</p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="display-font text-2xl text-gold-400">{t("home.sourcesTitle", lang)}</h2>
          <Link href="/library" className="text-sm text-gold-300 hover:underline">
            {t("home.viewAll", lang)} →
          </Link>
        </div>
        <div className="mt-4">
          <SourceList sources={sources.slice(0, 6)} />
        </div>
      </section>
    </div>
  );
}
