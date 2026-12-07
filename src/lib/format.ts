export type Lang = "th" | "en";
export type Bi = { th: string; en: string };
export type BiLike = { th?: string | null; en?: string | null } | string | null | undefined;

/** Picks the right language from a bilingual value, falling back to the other one. */
export function pick(v: BiLike, lang: Lang): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  return (lang === "en" ? v.en : v.th) || v.th || v.en || "";
}

export function bi(th: string, en: string): Bi {
  return { th, en };
}

// Level curve: XP needed to *reach* each level.
export const LEVEL_THRESHOLDS = [0, 150, 400, 750, 1200, 1800, 2600, 3600, 4800, 6200, 8000];

export function levelForXp(xp: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

export function levelProgress(xp: number): {
  level: number;
  intoLevel: number;
  needed: number;
  percent: number;
  nextAt: number | null;
} {
  const level = levelForXp(xp);
  const start = LEVEL_THRESHOLDS[level - 1];
  const next = LEVEL_THRESHOLDS[level] ?? null;
  if (next === null) {
    return { level, intoLevel: xp - start, needed: 0, percent: 100, nextAt: null };
  }
  const needed = next - start;
  return {
    level,
    intoLevel: xp - start,
    needed,
    percent: Math.min(100, Math.round(((xp - start) / needed) * 100)),
    nextAt: next,
  };
}

export const RANK_TITLES: Bi[] = [
  bi("นักสืบฝึกหัด", "Rookie Detective"),
  bi("ผู้สืบสวนภาคสนาม", "Field Investigator"),
  bi("นักสืบประวัติศาสตร์", "History Detective"),
  bi("นักวิเคราะห์หลักฐาน", "Evidence Analyst"),
  bi("ผู้เชี่ยวชาญโบราณคดี", "Archaeology Specialist"),
  bi("นักวิชาการมรดก", "Heritage Scholar"),
  bi("ผู้พิทักษ์มรดก", "Heritage Guardian"),
  bi("ปรมาจารย์นักสืบ", "Master Detective"),
  bi("ตำนานแห่งท่าแพ", "Legend of Tha Phae"),
  bi("ตำนานแห่งท่าแพ", "Legend of Tha Phae"),
  bi("ตำนานแห่งท่าแพ", "Legend of Tha Phae"),
];

export function rankTitle(level: number): Bi {
  return RANK_TITLES[Math.min(Math.max(level, 1), RANK_TITLES.length) - 1];
}

export function beToCe(be: number): number {
  return be - 543;
}

export function formatDate(value: Date | string | null | undefined, lang: Lang): string {
  if (!value) return "-";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(lang === "th" ? "th-TH-u-ca-buddhist" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export const FACT_LABEL: Record<string, Bi> = {
  fact: bi("ข้อเท็จจริง", "Fact"),
  inference: bi("ข้อสันนิษฐาน", "Inference"),
  legend: bi("เรื่องเล่า / ความเชื่อ", "Tradition / Legend"),
};

export const SOURCE_TYPE_LABEL: Record<string, Bi> = {
  government: bi("หน่วยงานราชการ", "Government"),
  academic: bi("วิชาการ", "Academic"),
  international: bi("องค์การระหว่างประเทศ", "International"),
  encyclopedia: bi("สารานุกรม (แหล่งรอง)", "Encyclopedia (secondary)"),
  media: bi("สื่อมวลชน", "Media"),
  book: bi("หนังสือ", "Book"),
};

export const MEDIA_KIND_LABEL: Record<string, Bi> = {
  illustration: bi("ภาพวาดประกอบ", "Illustration"),
  schematic: bi("แผนภาพ", "Schematic"),
  document: bi("เอกสาร", "Document"),
  photo: bi("ภาพถ่าย", "Photograph"),
  "ai-illustration": bi("ภาพประกอบสร้างด้วย AI", "AI-generated illustration"),
};

export const PUZZLE_TYPE_LABEL: Record<string, Bi> = {
  hidden_objects: bi("ค้นหาวัตถุ", "Hidden Objects"),
  clues: bi("วิเคราะห์เบาะแส", "Historical Clues"),
  quiz: bi("แบบทดสอบ", "Quiz"),
  matching: bi("จับคู่หลักฐาน", "Evidence Matching"),
  map: bi("สืบค้นบนแผนผัง", "Map Investigation"),
  document: bi("ตรวจสอบเอกสาร", "Document Examination"),
  collection: bi("รวบรวมหลักฐาน", "Evidence Collection"),
  analysis: bi("วิเคราะห์ประวัติศาสตร์", "Historical Analysis"),
  timeline: bi("เรียงลำดับเวลา", "Timeline Puzzle"),
  compare: bi("เปรียบเทียบภาพ", "Old vs New Comparison"),
  decision: bi("ตัดสินใจ", "Decision Making"),
  conservation: bi("สถานการณ์การอนุรักษ์", "Conservation Scenarios"),
  final: bi("ภารกิจตัดสิน", "Final Challenge"),
};
