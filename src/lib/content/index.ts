import type { Bi } from "@/lib/format";

// ---------------------------------------------------------------------------
// Seed content model. Everything here is written into PostgreSQL on first run
// and can afterwards be edited from the Admin Panel without touching code.
// ---------------------------------------------------------------------------

export type QuestionType = "single" | "multi" | "hotspot" | "matching" | "timeline";

export type SeedOption = {
  th: string;
  en: string;
  correct?: boolean;
  fb?: Bi;
  group?: string;
  groupLabel?: Bi;
};

export type SeedQuestion = {
  type: QuestionType;
  prompt: Bi;
  hint: Bi;
  points: number;
  explanation: Bi;
  evidence?: string; // evidence code
  sources?: string[]; // source codes
  config?: Record<string, unknown>;
  options: SeedOption[];
};

export type Hotspot = { id: string; x: number; y: number; w: number; h: number; label: Bi };

export type SceneConfig = {
  kind: "wall" | "map" | "compare";
  width: number;
  height: number;
  hotspots: Hotspot[];
};

export type SeedMission = {
  slug: string;
  title: Bi;
  briefing: Bi;
  objective: Bi;
  puzzleType: string;
  xpReward: number;
  passPercent: number;
  scene?: SceneConfig;
  questions: SeedQuestion[];
};

export type SeedCase = {
  slug: string;
  order: number;
  title: Bi;
  summary: Bi;
  era: Bi;
  accent: string;
  xpReward: number;
  missions: SeedMission[];
};

export type SeedSource = {
  code: string;
  title: string;
  author: string;
  publisher: string;
  url: string;
  year: string;
  type: "government" | "academic" | "international" | "encyclopedia" | "media" | "book";
  notesTh: string;
  notesEn: string;
};

export type SeedEvidence = {
  code: string;
  caseSlug: string;
  title: Bi;
  description: Bi;
  factType: "fact" | "inference" | "legend";
  mediaKind: "illustration" | "schematic" | "document" | "photo" | "ai-illustration";
  artKey: string;
  source: string;
};

export type SeedAchievement = {
  code: string;
  title: Bi;
  description: Bi;
  icon: string;
  xp: number;
  conditionType: string;
  conditionValue: string;
};

export * from "./scenes";
export * from "./sources";
export * from "./cases-a";
export * from "./cases-b";

import { CASES_A } from "./cases-a";
import { CASES_B } from "./cases-b";

export const SEED_CASES: SeedCase[] = [...CASES_A, ...CASES_B];
