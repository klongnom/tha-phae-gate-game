// Field definitions for the schema-driven Admin Panel. Pure data: shared by
// the API route (validation) and the Admin Panel UI (form rendering).
// Keys are camelCase and map to snake_case database columns.

export type FieldType = "text" | "textarea" | "number" | "boolean" | "select" | "image";

export type FieldDef = {
  key: string;
  label: { th: string; en: string };
  type: FieldType;
  options?: string[];
  required?: boolean;
  nullable?: boolean;
};

export type ResourceDef = {
  fields: FieldDef[];
  orderBy: "id" | "orderIndex";
  /** column -> translation override key */
  translations?: Record<string, { field: string; lang: "th" | "en" }>;
};

const L = (th: string, en: string) => ({ th, en });

export const ADMIN_RESOURCES: Record<string, ResourceDef> = {
  cases: {
    orderBy: "orderIndex",
    translations: {
      title_th: { field: "title", lang: "th" },
      title_en: { field: "title", lang: "en" },
      summary_th: { field: "summary", lang: "th" },
      summary_en: { field: "summary", lang: "en" },
      era_th: { field: "era", lang: "th" },
      era_en: { field: "era", lang: "en" },
    },
    fields: [
      { key: "slug", label: L("รหัส URL (slug)", "Slug"), type: "text", required: true },
      { key: "orderIndex", label: L("ลำดับ", "Order"), type: "number" },
      { key: "titleTh", label: L("ชื่อคดี (ไทย)", "Title (TH)"), type: "text", required: true },
      { key: "titleEn", label: L("ชื่อคดี (อังกฤษ)", "Title (EN)"), type: "text", required: true },
      { key: "summaryTh", label: L("สรุป (ไทย)", "Summary (TH)"), type: "textarea", required: true },
      { key: "summaryEn", label: L("สรุป (อังกฤษ)", "Summary (EN)"), type: "textarea", required: true },
      { key: "eraTh", label: L("ยุคสมัย (ไทย)", "Era (TH)"), type: "text" },
      { key: "eraEn", label: L("ยุคสมัย (อังกฤษ)", "Era (EN)"), type: "text" },
      { key: "coverImage", label: L("ภาพปก", "Cover image"), type: "image", nullable: true },
      { key: "accent", label: L("สีประจำคดี", "Accent"), type: "select", options: ["gold", "burgundy", "emerald", "navy"] },
      { key: "xpReward", label: L("XP เมื่อปิดคดี", "Case XP"), type: "number" },
      { key: "isPublished", label: L("เผยแพร่", "Published"), type: "boolean" },
    ],
  },
  missions: {
    orderBy: "orderIndex",
    translations: {
      title_th: { field: "title", lang: "th" },
      title_en: { field: "title", lang: "en" },
      briefing_th: { field: "briefing", lang: "th" },
      briefing_en: { field: "briefing", lang: "en" },
      objective_th: { field: "objective", lang: "th" },
      objective_en: { field: "objective", lang: "en" },
    },
    fields: [
      { key: "caseId", label: L("รหัสคดี", "Case ID"), type: "number", required: true },
      { key: "slug", label: L("รหัส URL (slug)", "Slug"), type: "text", required: true },
      { key: "orderIndex", label: L("ลำดับ", "Order"), type: "number" },
      { key: "titleTh", label: L("ชื่อภารกิจ (ไทย)", "Title (TH)"), type: "text", required: true },
      { key: "titleEn", label: L("ชื่อภารกิจ (อังกฤษ)", "Title (EN)"), type: "text", required: true },
      { key: "briefingTh", label: L("คำสั่งภารกิจ (ไทย)", "Briefing (TH)"), type: "textarea", required: true },
      { key: "briefingEn", label: L("คำสั่งภารกิจ (อังกฤษ)", "Briefing (EN)"), type: "textarea", required: true },
      { key: "objectiveTh", label: L("เป้าหมาย (ไทย)", "Objective (TH)"), type: "text" },
      { key: "objectiveEn", label: L("เป้าหมาย (อังกฤษ)", "Objective (EN)"), type: "text" },
      {
        key: "puzzleType",
        label: L("ประเภทเกม", "Puzzle type"),
        type: "select",
        options: ["hidden_objects", "clues", "quiz", "matching", "map", "document", "collection", "analysis", "timeline", "compare", "decision", "conservation", "final"],
      },
      { key: "xpReward", label: L("XP", "XP"), type: "number" },
      { key: "passPercent", label: L("เกณฑ์ผ่าน (%)", "Pass mark (%)"), type: "number" },
      { key: "isPublished", label: L("เผยแพร่", "Published"), type: "boolean" },
    ],
  },
  questions: {
    orderBy: "orderIndex",
    translations: {
      prompt_th: { field: "prompt", lang: "th" },
      prompt_en: { field: "prompt", lang: "en" },
    },
    fields: [
      { key: "missionId", label: L("รหัสภารกิจ", "Mission ID"), type: "number", required: true },
      { key: "orderIndex", label: L("ลำดับ", "Order"), type: "number" },
      { key: "questionType", label: L("ชนิดคำถาม", "Question type"), type: "select", options: ["single", "multi", "hotspot", "matching", "timeline"] },
      { key: "promptTh", label: L("โจทย์ (ไทย)", "Prompt (TH)"), type: "textarea", required: true },
      { key: "promptEn", label: L("โจทย์ (อังกฤษ)", "Prompt (EN)"), type: "textarea", required: true },
      { key: "hintTh", label: L("คำใบ้ (ไทย)", "Hint (TH)"), type: "textarea" },
      { key: "hintEn", label: L("คำใบ้ (อังกฤษ)", "Hint (EN)"), type: "textarea" },
      { key: "points", label: L("คะแนน", "Points"), type: "number" },
      { key: "explanationTh", label: L("คำอธิบาย (ไทย)", "Explanation (TH)"), type: "textarea" },
      { key: "explanationEn", label: L("คำอธิบาย (อังกฤษ)", "Explanation (EN)"), type: "textarea" },
      { key: "evidenceId", label: L("รหัสหลักฐาน", "Evidence ID"), type: "number", nullable: true },
    ],
  },
  answers: {
    orderBy: "orderIndex",
    translations: {
      answer_text_th: { field: "text", lang: "th" },
      answer_text_en: { field: "text", lang: "en" },
    },
    fields: [
      { key: "questionId", label: L("รหัสคำถาม", "Question ID"), type: "number", required: true },
      { key: "orderIndex", label: L("ลำดับ", "Order"), type: "number" },
      { key: "answerTextTh", label: L("ตัวเลือก (ไทย)", "Option (TH)"), type: "textarea", required: true },
      { key: "answerTextEn", label: L("ตัวเลือก (อังกฤษ)", "Option (EN)"), type: "textarea", required: true },
      { key: "isCorrect", label: L("เป็นคำตอบที่ถูก", "Correct answer"), type: "boolean" },
      { key: "feedbackTh", label: L("คำอธิบายตัวเลือก (ไทย)", "Option feedback (TH)"), type: "textarea" },
      { key: "feedbackEn", label: L("คำอธิบายตัวเลือก (อังกฤษ)", "Option feedback (EN)"), type: "textarea" },
      { key: "groupKey", label: L("กลุ่ม (จับคู่/จุดในภาพ)", "Group key (matching / hotspot)"), type: "text", nullable: true },
      { key: "groupLabelTh", label: L("ชื่อกลุ่ม (ไทย)", "Group label (TH)"), type: "text", nullable: true },
      { key: "groupLabelEn", label: L("ชื่อกลุ่ม (อังกฤษ)", "Group label (EN)"), type: "text", nullable: true },
    ],
  },
  evidence: {
    orderBy: "id",
    translations: {
      title_th: { field: "title", lang: "th" },
      title_en: { field: "title", lang: "en" },
      description_th: { field: "description", lang: "th" },
      description_en: { field: "description", lang: "en" },
    },
    fields: [
      { key: "code", label: L("รหัสหลักฐาน", "Code"), type: "text", required: true },
      { key: "caseId", label: L("รหัสคดี", "Case ID"), type: "number", nullable: true },
      { key: "sourceId", label: L("รหัสแหล่งอ้างอิง", "Source ID"), type: "number", nullable: true },
      { key: "titleTh", label: L("ชื่อ (ไทย)", "Title (TH)"), type: "text", required: true },
      { key: "titleEn", label: L("ชื่อ (อังกฤษ)", "Title (EN)"), type: "text", required: true },
      { key: "descriptionTh", label: L("คำอธิบาย (ไทย)", "Description (TH)"), type: "textarea", required: true },
      { key: "descriptionEn", label: L("คำอธิบาย (อังกฤษ)", "Description (EN)"), type: "textarea", required: true },
      { key: "factType", label: L("ประเภทข้อความ", "Statement type"), type: "select", options: ["fact", "inference", "legend"] },
      { key: "mediaKind", label: L("ชนิดสื่อ", "Media kind"), type: "select", options: ["illustration", "schematic", "document", "photo", "ai-illustration"] },
      { key: "artKey", label: L("ภาพประกอบในระบบ", "Built-in artwork"), type: "text" },
      { key: "imageUrl", label: L("รูปภาพ", "Image"), type: "image", nullable: true },
    ],
  },
  sources: {
    orderBy: "id",
    fields: [
      { key: "code", label: L("รหัสแหล่งข้อมูล", "Code"), type: "text", required: true },
      { key: "title", label: L("ชื่อเรื่อง", "Title"), type: "text", required: true },
      { key: "author", label: L("ผู้เขียน", "Author"), type: "text" },
      { key: "publisher", label: L("ผู้จัดทำ", "Publisher"), type: "text", required: true },
      { key: "url", label: L("URL", "URL"), type: "text" },
      { key: "publishedYear", label: L("ปีที่เผยแพร่", "Published year"), type: "text" },
      { key: "sourceType", label: L("ประเภท", "Type"), type: "select", options: ["government", "academic", "international", "encyclopedia", "media", "book"] },
      { key: "notesTh", label: L("หมายเหตุ (ไทย)", "Notes (TH)"), type: "textarea" },
      { key: "notesEn", label: L("หมายเหตุ (อังกฤษ)", "Notes (EN)"), type: "textarea" },
    ],
  },
  translations: {
    orderBy: "id",
    fields: [
      { key: "entityType", label: L("ชนิดเนื้อหา", "Entity type"), type: "select", options: ["case", "mission", "question", "answer", "evidence"] },
      { key: "entityId", label: L("รหัสเนื้อหา", "Entity ID"), type: "text", required: true },
      { key: "field", label: L("ฟิลด์", "Field"), type: "text", required: true },
      { key: "lang", label: L("ภาษา", "Language"), type: "select", options: ["th", "en"] },
      { key: "value", label: L("ข้อความ", "Value"), type: "textarea", required: true },
    ],
  },
  achievements: {
    orderBy: "id",
    fields: [
      { key: "code", label: L("รหัส", "Code"), type: "text", required: true },
      { key: "titleTh", label: L("ชื่อ (ไทย)", "Title (TH)"), type: "text", required: true },
      { key: "titleEn", label: L("ชื่อ (อังกฤษ)", "Title (EN)"), type: "text", required: true },
      { key: "descriptionTh", label: L("คำอธิบาย (ไทย)", "Description (TH)"), type: "textarea", required: true },
      { key: "descriptionEn", label: L("คำอธิบาย (อังกฤษ)", "Description (EN)"), type: "textarea", required: true },
      { key: "icon", label: L("ไอคอน", "Icon"), type: "text" },
      { key: "xpReward", label: L("XP", "XP"), type: "number" },
      { key: "conditionType", label: L("เงื่อนไข", "Condition"), type: "select", options: ["missions_completed", "case_completed", "all_cases", "perfect_mission", "no_hint_mission", "level", "hotspots_found"] },
      { key: "conditionValue", label: L("ค่าเงื่อนไข", "Condition value"), type: "text" },
    ],
  },
};

export const ADMIN_RESOURCE_ORDER = ["cases", "missions", "questions", "answers", "evidence", "sources", "translations", "achievements"] as const;

export const ENTITY_TYPE: Record<string, string> = {
  cases: "case",
  missions: "mission",
  questions: "question",
  answers: "answer",
  evidence: "evidence",
};
