import type { Hotspot, SceneConfig } from "./index";

const h = (id: string, x: number, y: number, w: number, hgt: number, th: string, en: string): Hotspot => ({
  id,
  x,
  y,
  w,
  h: hgt,
  label: { th, en },
});

// --- Scene 1: illustrated city wall (hidden objects) ------------------------
export const WALL_SCENE: SceneConfig = {
  kind: "wall",
  width: 1000,
  height: 620,
  hotspots: [
    h("door", 440, 250, 120, 200, "บานประตูไม้", "Wooden doors"),
    h("brick", 170, 452, 90, 44, "อิฐกำแพงเมือง", "City-wall brick"),
    h("moat", 560, 528, 380, 70, "คูเมือง", "Moat"),
    h("map", 752, 372, 130, 80, "แผนที่เก่า", "Old map"),
    h("pillar", 56, 352, 90, 180, "เสาจารึก", "Inscription pillar"),
    h("raft", 250, 540, 180, 56, "แพไม้", "Timber raft"),
    h("lantern", 648, 210, 60, 96, "โคมไฟ", "Lantern"),
    h("tree", 880, 180, 110, 260, "ต้นไม้", "Tree"),
    h("bird", 230, 76, 80, 50, "นก", "Bird"),
  ],
};

// --- Scene 2: schematic plan of the old city (not to scale) -----------------
export const MAP_SCENE: SceneConfig = {
  kind: "map",
  width: 1000,
  height: 700,
  hotspots: [
    h("gate-inner", 590, 300, 60, 60, "ประตูท่าแพชั้นใน (ประตูเชียงเรือก)", "Inner Tha Phae Gate (Chiang Rueak Gate)"),
    h("gate-outer", 790, 300, 60, 60, "ประตูท่าแพชั้นนอก", "Outer Tha Phae Gate"),
    h("ping-pier", 880, 295, 70, 70, "ท่าน้ำแม่น้ำปิง (ท่าแพ)", "Ping River pier (Tha Phae)"),
    h("ping-river", 928, 90, 56, 190, "แม่น้ำปิง", "Ping River"),
    h("jaeng-sriphum", 585, 95, 70, 70, "แจ่งศรีภูมิ", "Jaeng Sri Phum"),
    h("jaeng-katam", 585, 535, 70, 70, "แจ่งกะต่ำ", "Jaeng Katam"),
    h("jaeng-kuruang", 145, 535, 70, 70, "แจ่งกู่เรือง", "Jaeng Ku Ruang"),
    h("jaeng-hualin", 145, 95, 70, 70, "แจ่งหัวลิน", "Jaeng Hua Lin"),
    h("gate-changphuak", 265, 100, 70, 60, "ประตูช้างเผือก", "Chang Phueak Gate"),
    h("gate-chiangmai", 435, 540, 70, 60, "ประตูเชียงใหม่", "Chiang Mai Gate"),
    h("gate-suanprung", 245, 540, 70, 60, "ประตูสวนปรุง", "Suan Prung Gate"),
    h("gate-suandok", 145, 215, 70, 60, "ประตูสวนดอก", "Suan Dok Gate"),
    h("ban-chiangrueak", 650, 380, 80, 60, "บ้านเชียงเรือก", "Ban Chiang Rueak"),
    h("wat-saenfang", 715, 245, 70, 50, "วัดแสนฝาง", "Wat Saen Fang"),
    h("moat", 330, 86, 200, 28, "คูเมือง", "Moat"),
    h("inner-wall", 350, 118, 180, 24, "กำแพงเมืองชั้นใน", "Inner city wall"),
    h("outer-wall", 735, 92, 70, 64, "กำแพงเมืองชั้นนอก (คันดิน)", "Outer earthen wall"),
    h("thaphae-road", 670, 318, 80, 24, "ถนนท่าแพ", "Tha Phae Road"),
  ],
};

// --- Scene 3: old plan vs present structure (schematic) ---------------------
export const COMPARE_SCENE: SceneConfig = {
  kind: "compare",
  width: 1000,
  height: 520,
  hotspots: [
    h("bastion", 50, 240, 110, 110, "ป้อมยื่นข้างประตู", "Bastion beside the gate"),
    h("stagger", 300, 190, 110, 130, "ประตู 2 ชั้นวางเยื้องกัน", "Staggered double gate"),
    h("alignment", 150, 400, 160, 36, "แนวกำแพง", "Wall alignment"),
    h("bricks", 170, 110, 170, 90, "เนื้ออิฐกำแพง", "Brickwork"),
    h("doors", 330, 330, 60, 90, "บานประตูไม้", "Wooden doors"),
    h("moat", 40, 442, 420, 34, "คูเมือง", "Moat"),
    h("wall", 170, 215, 110, 60, "กำแพงอิฐ", "Brick wall"),
  ],
};
