import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorState, PageHeader, SignInPrompt } from "@/components/AppShell";
import { AchievementsView, AdminView, CertificateView, InvestigateView, LibraryView, MapView } from "@/components/KnowledgeViews";
import { CasesView, DashboardView, SettingsView } from "@/components/PlayerViews";
import { getCurrentUser, getLang } from "@/lib/auth";
import { MAP_SCENE } from "@/lib/content";
import { formatDate, type Bi } from "@/lib/format";
import { t } from "@/lib/i18n";
import {
  getAchievementsFor,
  getAdminData,
  getAdminStats,
  getCasesWithProgress,
  getCertificates,
  getDashboard,
  getEvidenceList,
  getInvestigation,
  getLeaderboard,
  getSources,
  verifyCertificate,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const TITLES: Record<string, string> = {
  dashboard: "nav.dashboard",
  cases: "nav.cases",
  map: "nav.map",
  investigate: "nav.investigate",
  achievements: "nav.achievements",
  library: "nav.library",
  certificate: "nav.certificate",
  settings: "nav.settings",
  admin: "nav.admin",
};

const MAP_INFO: Record<string, { text: Bi; source: string }> = {
  "gate-inner": {
    text: { th: "ประตูท่าแพชั้นใน เดิมชื่อประตูเชียงเรือก อยู่บนกำแพงเมืองชั้นในด้านทิศตะวันออก โครงสร้างที่เห็นในปัจจุบันสร้างขึ้นใหม่ใน พ.ศ. 2528–2529", en: "The inner Tha Phae Gate, formerly Chiang Rueak Gate, on the east side of the inner wall. The present structure was rebuilt in 1985–86." },
    source: "SAC-ARCH-565",
  },
  "gate-outer": {
    text: { th: "ประตูท่าแพชั้นนอก อยู่บริเวณหน้าวัดแสนฝาง บนแนวกำแพงเมืองชั้นนอก ต่อมาสลายไปเมื่อบ้านเมืองขยายตัว", en: "The outer Tha Phae Gate stood in front of Wat Saen Fang on the outer wall line and disappeared as the city expanded." },
    source: "SAC-ARCH-565",
  },
  "ping-pier": {
    text: { th: "ท่าน้ำแม่น้ำปิง ซึ่งเป็นที่มาของชื่อ “ท่าแพ” หมายถึงท่าน้ำที่มีแพจอด", en: "The landing on the Ping River that gave “Tha Phae” (raft landing) its name." },
    source: "SAC-ARCH-565",
  },
  "ping-river": {
    text: { th: "แม่น้ำปิง เส้นทางคมนาคมทางน้ำสำคัญของเชียงใหม่ ถนนท่าแพเชื่อมจากประตูท่าแพไปยังท่าน้ำ", en: "The Ping River, Chiang Mai's main waterway; Tha Phae Road links the gate to the river landing." },
    source: "FAD-ARCHIVES-THAPHAE",
  },
  "jaeng-sriphum": {
    text: { th: "แจ่งศรีภูมิ มุมกำแพงเมืองด้านตะวันออกเฉียงเหนือ เป็นจุดเริ่มต้นของการขุดคูเมือง", en: "Jaeng Sri Phum, the north-east corner bastion, where the digging of the moat began." },
    source: "SAC-ARCH-565",
  },
  "jaeng-katam": {
    text: { th: "แจ่งกะต่ำ ป้อมมุมกำแพงเมืองด้านตะวันออกเฉียงใต้", en: "Jaeng Katam, the south-east corner bastion." },
    source: "UNESCO-6003",
  },
  "jaeng-kuruang": {
    text: { th: "แจ่งกู่เรือง ป้อมมุมกำแพงเมืองด้านตะวันตกเฉียงใต้", en: "Jaeng Ku Ruang, the south-west corner bastion." },
    source: "UNESCO-6003",
  },
  "jaeng-hualin": {
    text: { th: "แจ่งหัวลิน ป้อมมุมกำแพงเมืองด้านตะวันตกเฉียงเหนือ", en: "Jaeng Hua Lin, the north-west corner bastion." },
    source: "UNESCO-6003",
  },
  "gate-changphuak": {
    text: { th: "ประตูช้างเผือก (เดิมชื่อประตูหัวเวียง) ประตูชั้นในด้านทิศเหนือ", en: "Chang Phueak Gate (formerly Hua Wiang), the northern inner gate." },
    source: "CMCITY-GATES",
  },
  "gate-chiangmai": {
    text: { th: "ประตูเชียงใหม่ (เดิมชื่อประตูท้ายเวียง) ประตูชั้นในด้านทิศใต้", en: "Chiang Mai Gate (formerly Tai Wiang), a southern inner gate." },
    source: "CMCITY-GATES",
  },
  "gate-suanprung": {
    text: { th: "ประตูสวนปรุง (แสนปุง) ประตูชั้นในด้านทิศใต้", en: "Suan Prung Gate (Saen Pung), a southern inner gate." },
    source: "CMCITY-GATES",
  },
  "gate-suandok": {
    text: { th: "ประตูสวนดอก ประตูชั้นในด้านทิศตะวันตก", en: "Suan Dok Gate, the western inner gate." },
    source: "CMCITY-GATES",
  },
  "ban-chiangrueak": {
    text: { th: "บ้านเชียงเรือก ชุมชนค้าขายนอกกำแพงเมือง เป็นที่มาของชื่อประตูเชียงเรือก", en: "Ban Chiang Rueak, the trading community outside the wall that gave Chiang Rueak Gate its name." },
    source: "SAC-ARCH-565",
  },
  "wat-saenfang": {
    text: { th: "วัดแสนฝาง วัดบนถนนท่าแพ อยู่บริเวณประตูท่าแพชั้นนอกเดิม", en: "Wat Saen Fang on Tha Phae Road, beside the former outer Tha Phae Gate." },
    source: "SAC-ARCH-565",
  },
  moat: {
    text: { th: "คูเมือง ขุดล้อมรอบกำแพงเมืองชั้นในทั้ง 4 ด้าน", en: "The moat, dug around all four sides of the inner wall." },
    source: "SAC-ARCH-565",
  },
  "inner-wall": {
    text: { th: "กำแพงเมืองชั้นใน กำแพงอิฐรูปสี่เหลี่ยมขนาดประมาณ 1,600 × 1,600 เมตร", en: "The inner city wall, a rectangular brick wall of about 1,600 × 1,600 metres." },
    source: "SAC-ARCH-565",
  },
  "outer-wall": {
    text: { th: "กำแพงเมืองชั้นนอก (คันดิน) รูปโค้งโอบล้อมกำแพงอิฐ สันนิษฐานว่ามีมาตั้งแต่รัชสมัยพญาติโลกราช", en: "The outer earthen wall curving around the brick wall, thought to date from King Tilokaraj's reign." },
    source: "SAC-ARCH-565",
  },
  "thaphae-road": {
    text: { th: "ถนนท่าแพ จากประตูท่าแพไปยังท่าน้ำแม่น้ำปิง เป็นย่านการค้าสำคัญของเชียงใหม่", en: "Tha Phae Road from the gate to the Ping River pier — a major trading quarter of Chiang Mai." },
    source: "FAD-ARCHIVES-THAPHAE",
  },
};

const GLOSSARY: Array<{ term: Bi; meaning: Bi; source: string }> = [
  { term: { th: "อินทขีล", en: "Inthakhil" }, meaning: { th: "คำภาษาบาลี แปลว่า เสาเขื่อน เสาหลักเมือง หรือธรณีประตู", en: "Pali for a weir post, a city pillar or a door threshold." }, source: "FAD7-2566" },
  { term: { th: "ประตูเชียงเรือก", en: "Chiang Rueak Gate" }, meaning: { th: "ชื่อเดิมของประตูท่าแพชั้นใน ตามชื่อหมู่บ้านเชียงเรือกนอกกำแพงเมือง", en: "The original name of the inner Tha Phae Gate, after the village outside the wall." }, source: "SAC-ARCH-565" },
  { term: { th: "ท่าแพ", en: "Tha Phae" }, meaning: { th: "ท่าน้ำริมแม่น้ำปิงที่มีแพจอด", en: "The landing on the Ping River where rafts moor." }, source: "SAC-ARCH-565" },
  { term: { th: "แจ่ง", en: "Jaeng" }, meaning: { th: "ป้อมมุมกำแพงเมือง เช่น แจ่งศรีภูมิ แจ่งกะต่ำ แจ่งกู่เรือง แจ่งหัวลิน", en: "A corner bastion of the city wall, e.g. Jaeng Sri Phum." }, source: "UNESCO-6003" },
  { term: { th: "กำแพงดิน", en: "Earthen wall" }, meaning: { th: "กำแพงเมืองชั้นนอก รูปโค้งโอบล้อมกำแพงอิฐ", en: "The outer rampart curving around the brick wall." }, source: "SAC-ARCH-565" },
  { term: { th: "อักษรธรรมล้านนา", en: "Lanna Tham script" }, meaning: { th: "อักษรที่ใช้เขียนภาษาบาลีและภาษาล้านนาในภาคเหนือ", en: "The script used for Pali and Lanna texts in northern Thailand." }, source: "SAC-INS-14533" },
  { term: { th: "พุทธศตวรรษ", en: "Buddhist century (BE)" }, meaning: { th: "ศตวรรษตามพุทธศักราช พุทธศตวรรษที่ 20 คือ พ.ศ. 1901–2000 (ค.ศ. 1358–1457)", en: "A century of the Buddhist Era; the 20th century BE is BE 1901–2000 (CE 1358–1457)." }, source: "ความรู้ทั่วไป / general" },
  { term: { th: "โบราณสถาน", en: "Ancient monument" }, meaning: { th: "อสังหาริมทรัพย์ที่มีคุณค่าทางศิลปะ ประวัติศาสตร์ หรือโบราณคดี ตาม พ.ร.บ. โบราณสถานฯ", en: "Immovable property of artistic, historical or archaeological value under the Ancient Monuments Act." }, source: "FAD-LEGAL-2561" },
];

type Props = {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const key = TITLES[section];
  if (!key) return {};
  const lang = await getLang();
  return { title: t(key, lang) };
}

export default async function SectionPage({ params, searchParams }: Props) {
  const { section } = await params;
  const query = await searchParams;
  const lang = await getLang();
  const user = await getCurrentUser();
  const header = (key: string, sub?: string) => <PageHeader kicker="THE LOST HISTORY" title={t(key, lang)} subtitle={sub} />;

  switch (section) {
    case "dashboard": {
      if (!user) return <SignInPrompt />;
      const d = await getDashboard(user.id);
      const certs = await getCertificates(user.id);
      return (
        <DashboardView
          name={user.displayName}
          xp={user.xp}
          level={user.level}
          rank={d.rank}
          totalPlayers={d.totalPlayers}
          missionsCompleted={d.missionsCompleted}
          totalMissions={d.totalMissions}
          stars={d.stars}
          evidenceFound={d.evidenceFound}
          evidenceTotal={d.evidenceTotal}
          cases={d.cases}
          badges={d.achievements.map((a) => ({ code: a.code, title: a.title, description: a.description, xp: a.xp, unlocked: a.unlocked }))}
          next={d.next ? { slug: d.next.slug, title: d.next.title, caseTitle: d.next.caseTitle, status: d.next.status } : null}
          hasCertificate={certs.length > 0}
        />
      );
    }

    case "cases": {
      const cases = await getCasesWithProgress(user?.id ?? null);
      return (
        <>
          {header("cases.title", t("cases.sub", lang))}
          <CasesView cases={cases} isLoggedIn={Boolean(user)} />
        </>
      );
    }

    case "map": {
      const [sources, cases] = await Promise.all([getSources(), getCasesWithProgress(user?.id ?? null)]);
      const mission = cases.flatMap((c) => c.missions).find((m) => m.slug === "c2-map-investigation");
      return (
        <>
          {header("map.title", t("map.sub", lang))}
          <MapView scene={MAP_SCENE} info={MAP_INFO} sources={sources} missionUnlocked={Boolean(user) && Boolean(mission) && mission?.status !== "locked"} />
        </>
      );
    }

    case "investigate": {
      if (!user) return <SignInPrompt />;
      const data = await getInvestigation(user.id);
      return (
        <>
          {header("investigate.title", t("investigate.sub", lang))}
          <InvestigateView items={data.items} discovered={data.discovered} total={data.total} />
        </>
      );
    }

    case "achievements": {
      const [achievements, leaderboard] = await Promise.all([getAchievementsFor(user?.id ?? ""), getLeaderboard(20)]);
      return (
        <>
          {header("achievements.title", t("achievements.sub", lang))}
          <AchievementsView
            achievements={achievements.map((a) => ({ code: a.code, title: a.title, description: a.description, xp: a.xp, unlocked: a.unlocked, unlockedAt: a.unlockedAt ? formatDate(a.unlockedAt, lang) : null }))}
            leaderboard={leaderboard}
            currentUserId={user?.id ?? null}
          />
        </>
      );
    }

    case "library": {
      const [sources, evidence] = await Promise.all([getSources(), getEvidenceList()]);
      return (
        <>
          {header("library.title", t("library.sub", lang))}
          <LibraryView sources={sources} evidence={evidence} glossary={GLOSSARY} />
        </>
      );
    }

    case "certificate": {
      const code = typeof query.code === "string" ? query.code.trim().toUpperCase() : null;
      const certs = user ? await getCertificates(user.id) : [];
      const verified = code ? await verifyCertificate(code) : null;
      const fmt = (c: { certificateCode: string; recipientName: string; titleTh: string; titleEn: string; totalScore: number; issuedAt: Date }) => ({
        code: c.certificateCode,
        recipientName: c.recipientName,
        titleTh: c.titleTh,
        titleEn: c.titleEn,
        totalScore: c.totalScore,
        issuedAt: formatDate(c.issuedAt, lang),
      });
      return (
        <>
          {header("certificate.title", t("certificate.sub", lang))}
          <CertificateView certificates={certs.map(fmt)} verified={verified ? fmt(verified) : null} queriedCode={code} isLoggedIn={Boolean(user)} />
        </>
      );
    }

    case "settings": {
      if (!user) return <SignInPrompt />;
      return <SettingsView email={user.email} displayName={user.displayName} role={user.role} memberSince={formatDate(user.createdAt, lang)} isGuest={user.email.endsWith("@guest.local")} />;
    }

    case "admin": {
      if (!user) return <SignInPrompt />;
      if (user.role !== "admin") return <ErrorState message={t("nav.admin", lang)} />;
      const [data, stats] = await Promise.all([getAdminData(), getAdminStats()]);
      return (
        <>
          {header("admin.title", t("admin.sub", lang))}
          <AdminView
            initial={{
              cases: data.cases,
              missions: data.missions,
              questions: data.questions,
              answers: data.answers,
              evidence: data.evidence,
              sources: data.sources,
              translations: data.translations,
              achievements: data.achievements,
            }}
            stats={stats}
          />
        </>
      );
    }

    default:
      notFound();
  }
}
