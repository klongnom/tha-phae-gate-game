import type { Bi } from "@/lib/format";
import type { SeedCase, SeedOption, SeedQuestion } from "./index";
import { MAP_SCENE, WALL_SCENE } from "./scenes";

const c = (th: string, en: string): SeedOption => ({ th, en, correct: true });
const w = (th: string, en: string): SeedOption => ({ th, en, correct: false });

const spotLabel = (id: string): Bi => {
  const found = MAP_SCENE.hotspots.find((s) => s.id === id);
  return found ? found.label : { th: id, en: id };
};

const NOT_HERE: Bi = {
  th: "ยังไม่ใช่จุดนี้ ลองสังเกตตำแหน่งอื่นบนแผนผัง",
  en: "Not this spot — look at another location on the plan.",
};

const mapQuestion = (
  prompt: Bi,
  hint: Bi,
  target: string,
  distractors: string[],
  explanation: Bi,
  sources: string[],
  evidence?: string,
): SeedQuestion => {
  const t = spotLabel(target);
  return {
    type: "hotspot",
    prompt,
    hint,
    points: 20,
    explanation,
    sources,
    evidence,
    config: { scene: "map" },
    options: [
      {
        group: target,
        correct: true,
        th: t.th,
        en: t.en,
        fb: { th: `ถูกต้อง: ${t.th}`, en: `Correct: ${t.en}` },
      },
      ...distractors.map((d) => ({
        group: d,
        th: spotLabel(d).th,
        en: spotLabel(d).en,
        fb: NOT_HERE,
      })),
    ],
  };
};

const INSCRIPTION_DOC = {
  title: {
    th: "คำถอดความจารึกประตูท่าแพ (ชม. 36/1) ด้านที่ 1",
    en: "Reading of the Tha Phae Gate inscription (ชม. 36/1), side 1",
  },
  lines: [
    { th: "ข้างบน: “อินทขีล มังค(ล) โสตถิ”", en: "Top: “อินทขีล มังค(ล) โสตถิ” (Inthakhil mang(k) sotthi)" },
    { th: "ข้างซ้าย: “อินทขีล สิทธิเชยย”", en: "Left: “อินทขีล สิทธิเชยย” (Inthakhil siddhi cheyya)" },
    { th: "ข้างขวา: “อิน….” (ชำรุด)", en: "Right: “อิน….” (damaged)" },
    { th: "ข้างล่าง: “อินทขีล โสตถิ มังคล”", en: "Bottom: “อินทขีล โสตถิ มังคล” (Inthakhil sotthi mangala)" },
  ],
  note: {
    th: "ถอดความตามส่วนจากการศึกษาของ ศ. ประเสริฐ ณ นคร ตามประกาศของสำนักศิลปากรที่ 7 เชียงใหม่ เมื่อ 1 พ.ย. 2566",
    en: "Partial reading by Prof. Prasert Na Nagara, as published by the Fine Arts Department Regional Office 7 on 1 Nov 2023",
  },
};

const docQuestion = (
  prompt: Bi,
  hint: Bi,
  correct: SeedOption,
  wrong: SeedOption[],
  explanation: Bi,
  sources: string[],
  evidence?: string,
): SeedQuestion => ({
  type: "single",
  prompt,
  hint,
  points: 20,
  explanation,
  sources,
  evidence,
  config: { document: INSCRIPTION_DOC },
  options: [correct, ...wrong],
});

// ===========================================================================
// CASE 01 — ต้นกำเนิดเมือง
// ===========================================================================
const case01: SeedCase = {
  slug: "case-01-origins",
  order: 1,
  accent: "gold",
  xpReward: 300,
  title: { th: "ต้นกำเนิดเมือง", en: "Origins of the City" },
  summary: {
    th: "พ.ศ. 1839 พญามังรายสถาปนาเชียงใหม่พร้อมคูเมืองและกำแพง ประตูท่าแพคือประตูด้านตะวันออกของเวียง คดีนี้ให้คุณสำรวจร่องรอยการก่อตั้งเมืองจากหลักฐานที่ตรวจสอบได้",
    en: "In BE 1839 (CE 1296) King Mangrai founded Chiang Mai with its moat and walls; Tha Phae is the eastern gate. This case asks you to trace the city's origins through verifiable evidence.",
  },
  era: { th: "พุทธศตวรรษที่ 19 (ค.ศ. 1296)", en: "13th century CE (BE 1839)" },
  missions: [
    {
      slug: "c1-hidden-objects",
      title: { th: "ร่องรอยที่กำแพงเมือง", en: "Traces at the City Wall" },
      briefing: {
        th: "คืนหนึ่งที่ข่วงประตูท่าแพ คุณได้รับแฟ้มคดีแรก “ต้นกำเนิดเมือง” ภาพวาดของกำแพงเมืองปรากฏขึ้นในสมุดบันทึก จงค้นหาวัตถุ 5 ชิ้นที่เป็นกุญแจสู่อดีตของเมือง",
        en: "One night at Tha Phae Gate you receive the first case file, “Origins of the City”. A drawing of the city wall appears in your notebook. Find the five objects that hold the key to the city's past.",
      },
      objective: {
        th: "ค้นหาวัตถุในภาพให้ครบ 5 ชิ้น แต่ละชิ้นจะเปิดเบาะแสพร้อมแหล่งอ้างอิง",
        en: "Find all five objects in the picture. Each one reveals a clue with its source.",
      },
      puzzleType: "hidden_objects",
      xpReward: 100,
      passPercent: 50,
      scene: WALL_SCENE,
      questions: [
        {
          type: "hotspot",
          prompt: {
            th: "ค้นหาวัตถุ 5 ชิ้นในภาพ: อิฐกำแพงเมือง บานประตูไม้ คูเมือง แผนที่เก่า และเสาจารึก",
            en: "Find five objects in the picture: a city-wall brick, the wooden doors, the moat, an old map, and an inscription pillar.",
          },
          hint: {
            th: "มองหาสิ่งที่อยู่ใกล้กำแพงอิฐ ประตูไม้สีแดงกลางภาพ ผืนน้ำด้านล่าง และวัตถุที่วางอยู่บนพื้น",
            en: "Look near the brick wall, at the red wooden doors in the centre, at the water below, and at objects lying on the ground.",
          },
          points: 100,
          explanation: {
            th: "วัตถุทั้ง 5 ชิ้นสะท้อนองค์ประกอบของเมือง ได้แก่ กำแพงอิฐ คูเมือง ประตู แผนที่ และจารึก ซึ่งเป็นหลักฐานที่ใช้ศึกษาประวัติศาสตร์ของประตูท่าแพได้จริง",
            en: "The five objects mirror the city's elements — brick wall, moat, gate, map and inscription — the kinds of evidence historians actually use for Tha Phae Gate.",
          },
          evidence: "brick-wall",
          sources: ["SAC-ARCH-565", "THWIKI-GATE", "SAC-INS-14533"],
          config: { scene: "wall" },
          options: [
            {
              group: "door",
              correct: true,
              th: "บานประตูไม้",
              en: "Wooden doors",
              fb: {
                th: "เบาะแส: ประตูท่าแพเป็นประตูเมืองเพียงแห่งเดียวของกำแพงชั้นในที่ยังมีบานประตูไม้ครบ (THWIKI-GATE)",
                en: "Clue: Tha Phae is the only gate of the inner wall that still has its complete wooden doors (THWIKI-GATE).",
              },
            },
            {
              group: "brick",
              correct: true,
              th: "อิฐกำแพงเมือง",
              en: "City-wall brick",
              fb: {
                th: "เบาะแส: กำแพงเมืองชั้นในเป็นกำแพงอิฐรูปสี่เหลี่ยมประมาณ 1,600 × 1,600 เมตร ล้อมรอบด้วยคูเมืองทั้ง 4 ด้าน (SAC-ARCH-565)",
                en: "Clue: the inner wall is a rectangular brick wall of about 1,600 × 1,600 metres, ringed by a moat on all four sides (SAC-ARCH-565).",
              },
            },
            {
              group: "moat",
              correct: true,
              th: "คูเมือง",
              en: "Moat",
              fb: {
                th: "เบาะแส: การขุดคูเมืองเริ่มจากทิศตะวันออกเฉียงเหนือ คือ แจ่งศรีภูมิ แล้วอ้อมไปทางทิศใต้ จนบรรจบครบทั้ง 4 ด้าน (SAC-ARCH-565)",
                en: "Clue: digging of the moat began in the north-east at Jaeng Sri Phum, then ran south until all four sides joined (SAC-ARCH-565).",
              },
            },
            {
              group: "map",
              correct: true,
              th: "แผนที่เก่า",
              en: "Old map",
              fb: {
                th: "เบาะแส: แผนที่เมืองนครเชียงใหม่ พ.ศ. 2436 ในรัชสมัยพระเจ้าอินทวิชยานนท์ แสดงประตูท่าแพ 2 ชั้น วางตำแหน่งเยื้องกันและมีป้อมยื่น (THWIKI-GATE)",
                en: "Clue: the 1893 map of Chiang Mai shows Tha Phae as a staggered double gate with a bastion (THWIKI-GATE).",
              },
            },
            {
              group: "pillar",
              correct: true,
              th: "เสาจารึก",
              en: "Inscription pillar",
              fb: {
                th: "เบาะแส: จารึกประตูท่าแพ (ชม. 36/1) เป็นหลักหินทรายสีเทา อักษรธรรมล้านนา ภาษาบาลี ไม่ปรากฏศักราช (SAC-INS-14533)",
                en: "Clue: the Tha Phae Gate inscription (ชม. 36/1) is a grey sandstone pillar in Lanna Tham script, Pali, without a date (SAC-INS-14533).",
              },
            },
            {
              group: "raft",
              th: "แพไม้",
              en: "Timber raft",
              fb: {
                th: "แพไม้เป็นเพียงภาพประกอบบรรยากาศ ไม่ใช่หลักฐานของคดีนี้",
                en: "The raft is only scenery, not evidence for this case.",
              },
            },
            {
              group: "lantern",
              th: "โคมไฟ",
              en: "Lantern",
              fb: { th: "โคมไฟเป็นเพียงภาพประกอบบรรยากาศ", en: "The lantern is only scenery." },
            },
            {
              group: "tree",
              th: "ต้นไม้",
              en: "Tree",
              fb: { th: "ต้นไม้เป็นเพียงภาพประกอบบรรยากาศ", en: "The tree is only scenery." },
            },
            {
              group: "bird",
              th: "นก",
              en: "Bird",
              fb: { th: "นกเป็นเพียงภาพประกอบบรรยากาศ", en: "The bird is only scenery." },
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "จากเบาะแสทั้ง 5 ชิ้น ข้อใดสรุปได้ถูกต้องที่สุด",
            en: "From the five clues, which statement is the most accurate?",
          },
          hint: {
            th: "นึกถึงประเภทของหลักฐานที่เบาะแสแต่ละชิ้นเป็นตัวแทน",
            en: "Think about what kind of evidence each clue stands for.",
          },
          points: 40,
          explanation: {
            th: "หลักฐานของเมืองมีทั้งหลักฐานทางกายภาพ (กำแพง คูเมือง ประตู) และหลักฐานเอกสาร (แผนที่ จารึก) การใช้หลายประเภทร่วมกันทำให้ภาพอดีตน่าเชื่อถือมากขึ้น",
            en: "Evidence for the city includes physical remains (wall, moat, gate) and documents (maps, inscriptions). Using several kinds together makes the picture of the past more reliable.",
          },
          sources: ["SAC-ARCH-565", "SAC-INS-14533"],
          options: [
            c(
              "เมืองเชียงใหม่มีกำแพงอิฐ คูเมือง และประตู และมีหลักฐานเอกสารกับจารึกช่วยให้ศึกษาประวัติศาสตร์ได้",
              "Chiang Mai had a brick wall, a moat and gates, and documents and inscriptions help us study its history",
            ),
            w("เมืองเชียงใหม่ไม่เคยมีกำแพงหรือคูเมือง", "Chiang Mai never had a wall or a moat"),
            w("แผนที่เป็นหลักฐานเพียงชนิดเดียวที่ใช้ศึกษาเมืองได้", "Maps are the only kind of evidence that can be used"),
            w("จารึกทุกหลักระบุปีที่สร้างเมืองอย่างชัดเจน", "Every inscription clearly states the year the city was founded"),
          ],
        },
      ],
    },
    {
      slug: "c1-historical-clues",
      title: { th: "อ่านร่องรอย", en: "Reading the Traces" },
      briefing: {
        th: "นักสืบที่ดีไม่ได้แค่เก็บหลักฐาน แต่ต้อง “อ่าน” ให้ออกว่าหลักฐานแต่ละชิ้นบอกอะไร และบอกได้มากน้อยเพียงใด",
        en: "A good detective does not just collect evidence but reads what each piece can — and cannot — prove.",
      },
      objective: {
        th: "เลือกข้อสรุปที่รอบคอบที่สุดจากหลักฐานที่ให้มา",
        en: "Choose the most careful conclusion from each piece of evidence.",
      },
      puzzleType: "clues",
      xpReward: 100,
      passPercent: 50,
      questions: [
        {
          type: "single",
          prompt: {
            th: "หลักฐาน: “แผนที่เมืองนครเชียงใหม่ พ.ศ. 2436 แสดงประตูท่าแพ 2 ชั้น วางตำแหน่งเยื้องกัน และมีป้อมยื่นออกมาข้างประตูเมือง” — ข้อใดคือข้อสรุปที่รอบคอบที่สุด",
            en: "Evidence: “The 1893 map of Chiang Mai shows Tha Phae as a double gate with staggered alignment and a bastion beside it.” Which conclusion is the most careful?",
          },
          hint: {
            th: "แผนที่บอกสภาพในปีที่ทำแผนที่ ไม่ได้บอกสภาพของสิ่งก่อสร้างในปัจจุบัน",
            en: "A map shows the state at the time it was drawn, not the present structure.",
          },
          points: 30,
          explanation: {
            th: "แผนที่ พ.ศ. 2436 เป็นหลักฐานว่าในปลายศตวรรษที่ 19 ประตูท่าแพมีลักษณะ 2 ชั้นวางเยื้องกันและมีป้อม แต่ไม่ได้แปลว่าโครงสร้างปัจจุบันตรงกับผังนั้นทุกประการ",
            en: "The 1893 map shows that in the late 19th century the gate was a staggered double gate with a bastion; it does not mean today's structure matches that plan exactly.",
          },
          evidence: "map-2436",
          sources: ["THWIKI-GATE"],
          options: [
            c(
              "ประตูท่าแพในอดีตมีระบบป้องกัน 2 ชั้นและมีป้อมยื่น ตามที่ปรากฏในแผนที่ พ.ศ. 2436",
              "In the past the gate had a double defensive layout with a bastion, as shown on the 1893 map",
            ),
            w("ประตูท่าแพที่เห็นในปัจจุบันสร้างตามผังนี้ทุกประการ", "Today's gate was built exactly according to this plan"),
            w("ประตูท่าแพสร้างขึ้นครั้งแรกใน พ.ศ. 2436", "The gate was first built in 1893"),
            w("ไม่เคยมีประตูท่าแพมาก่อน พ.ศ. 2436", "There was no Tha Phae Gate before 1893"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "หลักฐาน: “การขุดตรวจบริเวณประตูท่าแพพบฐานกำแพงอิฐ แนวอิฐกำหนดอายุไม่เกินพุทธศตวรรษที่ 20 หรือหลังจากนี้ และแนวกำแพงที่สร้างขึ้นใหม่ไม่ได้อยู่ในแนวของฐานกำแพงเดิม” — ข้อใดคือข้อสรุปที่รอบคอบที่สุด",
            en: "Evidence: “A test excavation at Tha Phae Gate found a brick wall base dated no earlier than the 20th century BE, and the newly built wall does not follow the original base.” Which conclusion is the most careful?",
          },
          hint: {
            th: "พุทธศตวรรษที่ 20 คือราว พ.ศ. 1901–2000 ซึ่งหลังสมัยพญามังรายมาก",
            en: "The 20th century BE is roughly BE 1901–2000, long after King Mangrai.",
          },
          points: 30,
          explanation: {
            th: "รายงานการขุดตรวจของหน่วยศิลปากรที่ 4 ระบุว่าแนวอิฐที่พบมีอายุไม่เกินพุทธศตวรรษที่ 20 หรือหลังจากนี้ และแนวกำแพงใหม่ไม่ตรงกับแนวฐานเดิม",
            en: "The Fine Arts Department's excavation report dates the brick alignment to no earlier than the 20th century BE and notes that the new wall does not sit on the original base.",
          },
          evidence: "excavation",
          sources: ["SAC-ARCH-565"],
          options: [
            c(
              "กำแพงอิฐที่เห็นอยู่ในปัจจุบันไม่ใช่ของดั้งเดิม และไม่ได้สร้างทับแนวฐานกำแพงเดิมทุกจุด",
              "The brick wall seen today is not original and does not sit exactly on the original base",
            ),
            w("กำแพงอิฐที่เห็นอยู่สร้างตั้งแต่สมัยพญามังราย", "The brick wall seen today was built in King Mangrai's time"),
            w("ไม่เคยมีกำแพงเมืองบริเวณนี้มาก่อน", "There was never a city wall here"),
            w("ฐานกำแพงเดิมมีอายุเกิน 700 ปี", "The original wall base is more than 700 years old"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "หลักฐาน: “ประตูท่าแพชั้นในเดิมชื่อประตูเชียงเรือก ตามหมู่บ้านเชียงเรือกนอกกำแพง ส่วนประตูท่าแพชั้นนอกอยู่บริเวณหน้าวัดแสนฝาง” — ข้อใดอธิบายความสัมพันธ์ของชื่อได้ถูกต้อง",
            en: "Evidence: “The inner gate was originally Chiang Rueak Gate, named after the village outside the wall, while the outer Tha Phae Gate stood in front of Wat Saen Fang.” Which explanation is correct?",
          },
          hint: {
            th: "ชื่อ “ท่าแพ” เดิมเป็นของประตูใด",
            en: "Which gate did the name “Tha Phae” originally belong to?",
          },
          points: 30,
          explanation: {
            th: "ชื่อ “ท่าแพ” เดิมเป็นของประตูชั้นนอก เมื่อประตูชั้นนอกสลายไป ประตูเชียงเรือกซึ่งเป็นประตูชั้นในจึงถูกเรียกว่าประตูท่าแพ",
            en: "The name “Tha Phae” first belonged to the outer gate. After the outer gate disappeared, the inner Chiang Rueak Gate came to be called Tha Phae Gate.",
          },
          evidence: "gate-names",
          sources: ["SAC-ARCH-565", "CMCITY-GATES"],
          options: [
            c(
              "ชื่อ “ท่าแพ” เดิมเป็นของประตูชั้นนอก เมื่อประตูชั้นนอกสลายไป ประตูเชียงเรือกจึงถูกเรียกว่าประตูท่าแพ",
              "“Tha Phae” was originally the outer gate's name; after it disappeared, Chiang Rueak Gate became known as Tha Phae Gate",
            ),
            w("ประตูเชียงเรือกตั้งอยู่ที่วัดแสนฝาง", "Chiang Rueak Gate stood at Wat Saen Fang"),
            w("ประตูท่าแพชั้นนอกอยู่ด้านทิศตะวันตกของเมือง", "The outer Tha Phae Gate was on the west side"),
            w("ชื่อทั้งสองไม่เกี่ยวข้องกัน", "The two names are unrelated"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "หลักฐาน: “จารึกประตูท่าแพ (ชม. 36/1) ไม่ปรากฏศักราช” — นักสืบควรสรุปอย่างไร",
            en: "Evidence: “The Tha Phae Gate inscription (ชม. 36/1) bears no date.” How should a detective conclude?",
          },
          hint: {
            th: "การไม่มีวันที่ในจารึกไม่ได้แปลว่าไร้คุณค่า",
            en: "The absence of a date does not mean the inscription is worthless.",
          },
          points: 30,
          explanation: {
            th: "เมื่อจารึกไม่ระบุศักราช นักวิชาการจึงต้องอาศัยบริบท รูปแบบอักษร และหลักฐานอื่นประกอบการกำหนดอายุ",
            en: "Without a date, scholars must rely on context, script style and other evidence to assess age.",
          },
          evidence: "inscription-1",
          sources: ["SAC-INS-14533"],
          options: [
            c(
              "ยังกำหนดอายุจากตัวจารึกเองไม่ได้ ต้องอาศัยบริบทและหลักฐานอื่นประกอบ",
              "Its age cannot be fixed from the inscription alone; context and other evidence are needed",
            ),
            w("จารึกนี้ไม่ใช่โบราณวัตถุ", "The inscription is not an ancient object"),
            w("จารึกนี้สร้างขึ้นใน พ.ศ. 2566", "The inscription was made in 2023"),
            w("จารึกนี้ไม่มีคุณค่าทางประวัติศาสตร์", "The inscription has no historical value"),
          ],
        },
      ],
    },
    {
      slug: "c1-quiz",
      title: { th: "แบบทดสอบต้นกำเนิดเมือง", en: "Origins Quiz" },
      briefing: {
        th: "ถึงเวลาทบทวนข้อเท็จจริงพื้นฐานของเมืองเชียงใหม่จากแหล่งข้อมูลทางการ",
        en: "Time to review the basic facts about Chiang Mai's origins from official sources.",
      },
      objective: {
        th: "ตอบคำถาม 5 ข้อให้ถูกต้อง",
        en: "Answer all five questions correctly.",
      },
      puzzleType: "quiz",
      xpReward: 120,
      passPercent: 50,
      questions: [
        {
          type: "single",
          prompt: {
            th: "พญามังรายสถาปนาเมืองเชียงใหม่เสร็จสมบูรณ์ในปีใด",
            en: "In which year did King Mangrai complete the founding of Chiang Mai?",
          },
          hint: { th: "ค.ศ. 1296", en: "CE 1296" },
          points: 20,
          explanation: {
            th: "การสร้างเมืองเริ่มกรุยเขตตั้งแต่ พ.ศ. 1835 แล้วเสร็จใน พ.ศ. 1839 (ค.ศ. 1296)",
            en: "Construction began with clearing the site in BE 1835 and was completed in BE 1839 (CE 1296).",
          },
          sources: ["SAC-ARCH-565", "UNESCO-6003"],
          options: [
            c("พ.ศ. 1839 (ค.ศ. 1296)", "BE 1839 (CE 1296)"),
            w("พ.ศ. 1804 (ค.ศ. 1261)", "BE 1804 (CE 1261)"),
            w("พ.ศ. 2060 (ค.ศ. 1517)", "BE 2060 (CE 1517)"),
            w("พ.ศ. 2339 (ค.ศ. 1796)", "BE 2339 (CE 1796)"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "กำแพงเมืองชั้นในของเชียงใหม่มีรูปร่างและขนาดโดยประมาณเท่าใด",
            en: "What is the approximate shape and size of Chiang Mai's inner wall?",
          },
          hint: { th: "เป็นรูปสี่เหลี่ยมจตุรัส", en: "It is a square." },
          points: 20,
          explanation: {
            th: "กำแพงอิฐรูปสี่เหลี่ยมขนาดประมาณ 1,600 × 1,600 เมตร ล้อมรอบด้วยคูเมืองทั้ง 4 ด้าน",
            en: "A rectangular brick wall of about 1,600 × 1,600 metres, surrounded by the moat on all four sides.",
          },
          evidence: "brick-wall",
          sources: ["SAC-ARCH-565"],
          options: [
            c("รูปสี่เหลี่ยม ประมาณ 1,600 × 1,600 เมตร", "Rectangular, about 1,600 × 1,600 metres"),
            w("รูปวงกลม รัศมีประมาณ 500 เมตร", "Circular, radius about 500 metres"),
            w("รูปสามเหลี่ยม ด้านละประมาณ 3 กิโลเมตร", "Triangular, about 3 km per side"),
            w("รูปสี่เหลี่ยมผืนผ้า 2,000 × 3,000 เมตร", "Rectangular, 2,000 × 3,000 metres"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ประตูท่าแพตั้งอยู่ด้านใดของกำแพงเมืองชั้นใน",
            en: "On which side of the inner wall does Tha Phae Gate stand?",
          },
          hint: { th: "เป็นทางออกสู่แม่น้ำปิง", en: "It leads towards the Ping River." },
          points: 20,
          explanation: {
            th: "ประตูท่าแพอยู่ด้านทิศตะวันออกของกำแพงเมืองชั้นใน",
            en: "Tha Phae Gate is on the eastern side of the inner wall.",
          },
          evidence: "five-gates",
          sources: ["SAC-ARCH-565"],
          options: [
            c("ด้านทิศตะวันออก", "East"),
            w("ด้านทิศตะวันตก", "West"),
            w("ด้านทิศเหนือ", "North"),
            w("ด้านทิศใต้", "South"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "กำแพงเมืองชั้นในมีประตูเมืองกี่ประตู และประตูใดอยู่ทิศใต้",
            en: "How many gates does the inner wall have, and which ones are on the south?",
          },
          hint: { th: "ด้านใต้มีสองประตู", en: "There are two on the south side." },
          points: 20,
          explanation: {
            th: "มี 5 ประตู ได้แก่ ท่าแพ (ตะวันออก) ช้างเผือก (เหนือ) สวนดอก (ตะวันตก) เชียงใหม่และสวนปรุง (ใต้)",
            en: "Five gates: Tha Phae (east), Chang Phueak (north), Suan Dok (west), Chiang Mai and Suan Prung (south).",
          },
          evidence: "five-gates",
          sources: ["SAC-ARCH-565", "CMCITY-GATES"],
          options: [
            c("5 ประตู — ประตูเชียงใหม่และประตูสวนปรุงอยู่ทิศใต้", "Five — Chiang Mai Gate and Suan Prung Gate are on the south"),
            w("4 ประตู — ประตูสวนดอกอยู่ทิศใต้", "Four — Suan Dok Gate is on the south"),
            w("3 ประตู — ประตูช้างเผือกอยู่ทิศใต้", "Three — Chang Phueak Gate is on the south"),
            w("6 ประตู — ประตูท่าแพอยู่ทิศใต้", "Six — Tha Phae Gate is on the south"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "การขุดคูเมืองเชียงใหม่เริ่มจากจุดใด",
            en: "Where did the digging of Chiang Mai's moat begin?",
          },
          hint: { th: "เริ่มจากมุมเมืองด้านตะวันออกเฉียงเหนือ", en: "It began at the north-east corner." },
          points: 20,
          explanation: {
            th: "การขุดคูเมืองเริ่มจากทิศตะวันออกเฉียงเหนือ คือ แจ่งศรีภูมิ อันเป็นศรีพระนคร แล้วจึงอ้อมล้อมไปทางทิศใต้",
            en: "Digging began in the north-east at Jaeng Sri Phum, the auspicious corner, and then continued south.",
          },
          evidence: "moat",
          sources: ["SAC-ARCH-565"],
          options: [
            c("แจ่งศรีภูมิ (มุมตะวันออกเฉียงเหนือ)", "Jaeng Sri Phum (north-east corner)"),
            w("แจ่งกะต่ำ (มุมตะวันออกเฉียงใต้)", "Jaeng Katam (south-east corner)"),
            w("ประตูสวนดอก (ด้านตะวันตก)", "Suan Dok Gate (west)"),
            w("กลางเมือง บริเวณวัดสะดือเมือง", "The city centre at Wat Sadue Muang"),
          ],
        },
      ],
    },
  ],
};

// ===========================================================================
// CASE 02 — ปริศนาประตูท่าแพ
// ===========================================================================
const case02: SeedCase = {
  slug: "case-02-riddle",
  order: 2,
  accent: "burgundy",
  xpReward: 300,
  title: { th: "ปริศนาประตูท่าแพ", en: "The Riddle of Tha Phae Gate" },
  summary: {
    th: "ทำไมประตูที่ชื่อ “ท่าแพ” จึงเคยชื่อ “เชียงเรือก” และเหตุใดถนนสายนี้จึงมีประตูถึงสองชั้น คดีนี้ให้คุณจับคู่หลักฐานและสืบค้นตำแหน่งบนแผนผังเมือง",
    en: "Why was the gate called “Chiang Rueak” before “Tha Phae”, and why did this road have two gates? Match the evidence and locate each site on the city plan.",
  },
  era: { th: "พุทธศตวรรษที่ 19–25", en: "13th–19th century CE" },
  missions: [
    {
      slug: "c2-evidence-matching",
      title: { th: "จับคู่หลักฐาน", en: "Matching the Evidence" },
      briefing: {
        th: "แฟ้มคดีมีหลักฐาน 6 ชิ้น แต่ละชิ้น “บอก” บางอย่างเกี่ยวกับประตูท่าแพ จงจับคู่หลักฐานกับสิ่งที่มันบอกให้ถูกต้อง",
        en: "The file holds six pieces of evidence, each telling us something about Tha Phae Gate. Match each one with what it shows.",
      },
      objective: {
        th: "จับคู่หลักฐานทั้ง 6 ชิ้นให้ถูกต้อง",
        en: "Match all six pieces of evidence correctly.",
      },
      puzzleType: "matching",
      xpReward: 120,
      passPercent: 50,
      questions: [
        {
          type: "matching",
          prompt: {
            th: "จับคู่ “หลักฐาน” ทางซ้าย กับ “สิ่งที่หลักฐานบอก” ทางขวา",
            en: "Match each piece of evidence on the left with what it tells us on the right.",
          },
          hint: {
            th: "แผนที่บอกผัง ภาพถ่ายบอกรูปลักษณ์ การขุดตรวจบอกอายุและแนวกำแพง",
            en: "Maps show layout, photographs show appearance, excavations show age and alignment.",
          },
          points: 120,
          explanation: {
            th: "หลักฐานแต่ละประเภทตอบคำถามคนละอย่าง การรู้ว่าหลักฐานใดตอบคำถามใดคือหัวใจของการสืบสวนทางประวัติศาสตร์",
            en: "Each kind of evidence answers a different question; knowing which answers which is the heart of historical investigation.",
          },
          evidence: "map-2436",
          sources: ["CMCITY-GATES", "THWIKI-GATE", "SAC-ARCH-565", "SAC-INS-14533"],
          options: [
            {
              group: "photo",
              groupLabel: { th: "ภาพถ่ายประตูเมืองเก่า (สมัยรัชกาลที่ 5)", en: "Old photograph of a city gate (reign of Rama V)" },
              correct: true,
              th: "ใช้เป็นต้นแบบในการบูรณะประตูท่าแพ พ.ศ. 2528–2529",
              en: "Used as the model for the 1985–86 restoration of Tha Phae Gate",
            },
            {
              group: "map",
              groupLabel: { th: "แผนที่เมืองนครเชียงใหม่ พ.ศ. 2436", en: "Map of Chiang Mai, BE 2436 (1893)" },
              correct: true,
              th: "แสดงประตู 2 ชั้น วางเยื้องกัน และมีป้อมยื่น",
              en: "Shows a staggered double gate with a bastion",
            },
            {
              group: "dig",
              groupLabel: { th: "ฐานกำแพงอิฐที่ขุดตรวจบริเวณประตูท่าแพ", en: "Brick wall base excavated at Tha Phae Gate" },
              correct: true,
              th: "อายุไม่เกินพุทธศตวรรษที่ 20 และแนวกำแพงใหม่ไม่ตรงแนวฐานเดิม",
              en: "Dated no earlier than the 20th century BE; the new wall is not on the original base",
            },
            {
              group: "inscription",
              groupLabel: { th: "จารึกประตูท่าแพ (ชม. 36/1)", en: "Tha Phae Gate inscription (ชม. 36/1)" },
              correct: true,
              th: "หลักหินทรายสีเทา อักษรธรรมล้านนา ภาษาบาลี ไม่ปรากฏศักราช",
              en: "Grey sandstone pillar, Lanna Tham script, Pali, no date",
            },
            {
              group: "name",
              groupLabel: { th: "ชื่อ “ประตูเชียงเรือก”", en: "The name “Chiang Rueak Gate”" },
              correct: true,
              th: "ชื่อเดิมของประตูท่าแพชั้นใน ตามหมู่บ้านเชียงเรือก",
              en: "The original name of the inner Tha Phae Gate, after Ban Chiang Rueak",
            },
            {
              group: "word",
              groupLabel: { th: "คำว่า “ท่าแพ”", en: "The word “Tha Phae”" },
              correct: true,
              th: "ท่าน้ำริมแม่น้ำปิงที่มีแพจอด เป็นทางออกสู่ท่าน้ำ",
              en: "The landing on the Ping River where rafts moor — the way out to the pier",
            },
          ],
        },
      ],
    },
    {
      slug: "c2-map-investigation",
      title: { th: "สืบค้นบนแผนผังเมือง", en: "Map Investigation" },
      briefing: {
        th: "แผนผังเชิงสัญลักษณ์ของเวียงเชียงใหม่ (ไม่มีมาตราส่วน) แสดงกำแพงเมืองชั้นใน คูเมือง กำแพงดินชั้นนอก และแม่น้ำปิง จงคลิกตำแหน่งที่คำถามถามถึง",
        en: "This schematic plan of Chiang Mai (not to scale) shows the inner wall, the moat, the outer earthen wall and the Ping River. Click the location each question asks for.",
      },
      objective: {
        th: "คลิกตำแหน่งให้ถูกต้องทั้ง 5 ข้อ",
        en: "Click the correct location for all five questions.",
      },
      puzzleType: "map",
      xpReward: 120,
      passPercent: 50,
      scene: MAP_SCENE,
      questions: [
        mapQuestion(
          {
            th: "คลิกที่ตำแหน่ง “ประตูท่าแพชั้นใน” (ชื่อเดิม: ประตูเชียงเรือก)",
            en: "Click the location of the inner Tha Phae Gate (formerly Chiang Rueak Gate).",
          },
          { th: "อยู่บนกำแพงเมืองชั้นในด้านทิศตะวันออก", en: "It is on the east side of the inner wall." },
          "gate-inner",
          ["gate-outer", "gate-changphuak", "gate-suandok"],
          {
            th: "ประตูท่าแพชั้นในอยู่บนกำแพงเมืองชั้นในด้านทิศตะวันออก",
            en: "The inner Tha Phae Gate stands on the eastern side of the inner wall.",
          },
          ["SAC-ARCH-565"],
          "gate-names",
        ),
        mapQuestion(
          {
            th: "คลิกที่ตำแหน่ง “ประตูท่าแพชั้นนอก” ซึ่งอยู่บริเวณหน้าวัดแสนฝาง",
            en: "Click the location of the outer Tha Phae Gate, in front of Wat Saen Fang.",
          },
          { th: "อยู่บนแนวกำแพงดินชั้นนอก ทางทิศตะวันออกของประตูชั้นใน", en: "It is on the outer earthen wall, east of the inner gate." },
          "gate-outer",
          ["gate-inner", "wat-saenfang", "gate-chiangmai"],
          {
            th: "ประตูท่าแพชั้นนอกอยู่บริเวณหน้าวัดแสนฝาง บนแนวกำแพงเมืองชั้นนอก",
            en: "The outer Tha Phae Gate stood in front of Wat Saen Fang on the outer wall line.",
          },
          ["SAC-ARCH-565", "THWIKI-GATE"],
          "gate-names",
        ),
        mapQuestion(
          {
            th: "คลิกที่ตำแหน่ง “ท่าน้ำแม่น้ำปิง” ซึ่งเป็นที่มาของชื่อท่าแพ",
            en: "Click the Ping River pier, which gave Tha Phae its name.",
          },
          { th: "อยู่สุดถนนท่าแพทางทิศตะวันออก", en: "It is at the eastern end of Tha Phae Road." },
          "ping-pier",
          ["ping-river", "thaphae-road", "ban-chiangrueak"],
          {
            th: "ท่าแพคือท่าน้ำริมแม่น้ำปิงซึ่งเป็นทางออกของถนนท่าแพ",
            en: "Tha Phae is the landing on the Ping River at the end of Tha Phae Road.",
          },
          ["SAC-ARCH-565", "FAD-ARCHIVES-THAPHAE"],
          "thaphae-meaning",
        ),
        mapQuestion(
          {
            th: "คลิกที่ “แจ่งศรีภูมิ” จุดเริ่มต้นของการขุดคูเมือง",
            en: "Click Jaeng Sri Phum, where the digging of the moat began.",
          },
          { th: "เป็นมุมกำแพงเมืองด้านตะวันออกเฉียงเหนือ", en: "It is the north-east corner of the wall." },
          "jaeng-sriphum",
          ["jaeng-katam", "jaeng-hualin", "jaeng-kuruang"],
          {
            th: "แจ่งศรีภูมิอยู่มุมตะวันออกเฉียงเหนือ เป็นจุดเริ่มการขุดคูเมือง",
            en: "Jaeng Sri Phum is the north-east corner, where the moat digging began.",
          },
          ["SAC-ARCH-565"],
          "moat",
        ),
        mapQuestion(
          {
            th: "คลิกที่ “บ้านเชียงเรือก” ชุมชนการค้านอกกำแพงเมือง",
            en: "Click Ban Chiang Rueak, the trading community outside the wall.",
          },
          { th: "อยู่นอกกำแพงเมืองชั้นในทางทิศตะวันออก", en: "It lies outside the inner wall to the east." },
          "ban-chiangrueak",
          ["wat-saenfang", "gate-inner", "outer-wall"],
          {
            th: "บ้านเชียงเรือกเป็นชุมชนค้าขายนอกกำแพงเมืองชั้นใน และเป็นที่มาของชื่อประตูเชียงเรือก",
            en: "Ban Chiang Rueak was a trading community outside the inner wall and gave Chiang Rueak Gate its name.",
          },
          ["SAC-ARCH-565", "CMCITY-GATES"],
          "gate-names",
        ),
      ],
    },
    {
      slug: "c2-quiz",
      title: { th: "แบบทดสอบปริศนาประตูท่าแพ", en: "Riddle Quiz" },
      briefing: {
        th: "ทบทวนเรื่องชื่อประตู ตำแหน่ง และความหมายของ “ท่าแพ”",
        en: "Review the gate's names, locations and the meaning of “Tha Phae”.",
      },
      objective: { th: "ตอบคำถาม 5 ข้อให้ถูกต้อง", en: "Answer all five questions correctly." },
      puzzleType: "quiz",
      xpReward: 120,
      passPercent: 50,
      questions: [
        {
          type: "single",
          prompt: { th: "ประตูท่าแพชั้นในมีชื่อเดิมว่าอะไร", en: "What was the inner Tha Phae Gate originally called?" },
          hint: { th: "ตั้งตามชื่อหมู่บ้านใกล้ประตู", en: "It was named after a nearby village." },
          points: 20,
          explanation: {
            th: "ประตูท่าแพชั้นในเดิมชื่อประตูเชียงเรือก เพราะอยู่ใกล้หมู่บ้านเชียงเรือก",
            en: "The inner gate was originally Chiang Rueak Gate, named after nearby Ban Chiang Rueak.",
          },
          evidence: "gate-names",
          sources: ["SAC-ARCH-565", "THWIKI-GATE"],
          options: [
            c("ประตูเชียงเรือก", "Chiang Rueak Gate"),
            w("ประตูหัวเวียง", "Hua Wiang Gate"),
            w("ประตูท้ายเวียง", "Tai Wiang Gate"),
            w("ประตูช้างม่อย", "Chang Moen Gate"),
          ],
        },
        {
          type: "single",
          prompt: { th: "ประตูท่าแพชั้นนอกตั้งอยู่บริเวณใด", en: "Where did the outer Tha Phae Gate stand?" },
          hint: { th: "อยู่หน้าวัดแห่งหนึ่งบนถนนท่าแพ", en: "It stood in front of a temple on Tha Phae Road." },
          points: 20,
          explanation: {
            th: "ประตูท่าแพชั้นนอกอยู่บริเวณหน้าวัดแสนฝาง บนแนวกำแพงเมืองชั้นนอก",
            en: "The outer gate stood in front of Wat Saen Fang on the outer wall line.",
          },
          sources: ["SAC-ARCH-565", "THWIKI-GATE"],
          options: [
            c("หน้าวัดแสนฝาง", "In front of Wat Saen Fang"),
            w("หน้าวัดเชียงมั่น", "In front of Wat Chiang Man"),
            w("หน้าวัดสวนดอก", "In front of Wat Suan Dok"),
            w("ริมคูเมืองด้านทิศเหนือ", "Beside the northern moat"),
          ],
        },
        {
          type: "single",
          prompt: { th: "คำว่า “ท่าแพ” มีความหมายว่าอย่างไร", en: "What does “Tha Phae” mean?" },
          hint: { th: "คำว่า “ท่า” และ “แพ”", en: "Think of “tha” (pier) and “phae” (raft)." },
          points: 20,
          explanation: {
            th: "ท่าแพคือท่าน้ำริมแม่น้ำปิงที่มีแพจอด เป็นทางออกสู่ท่าน้ำของแม่น้ำปิง",
            en: "Tha Phae is the landing on the Ping River where rafts moor — the way out to the river.",
          },
          evidence: "thaphae-meaning",
          sources: ["SAC-ARCH-565"],
          options: [
            c("ท่าน้ำที่มีแพจอด เป็นทางออกสู่แม่น้ำปิง", "A landing where rafts moor, leading out to the Ping River"),
            w("ท่าเรือสำหรับเรือสำเภา", "A pier for ocean-going junks"),
            w("ท่าข้ามสำหรับช้างศึก", "A crossing for war elephants"),
            w("ท่าจอดรถไฟ", "A railway halt"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ในสมัยพระเจ้าอินทวิชยานนท์ (พ.ศ. 2416–2440) ประตูเชียงเรือกถูกเรียกว่าอย่างไร",
            en: "Under King Inthawichayanon (1873–1897), what was Chiang Rueak Gate called?",
          },
          hint: { th: "ตั้งชื่อให้คู่กับประตูอีกแห่งบนถนนสายเดียวกัน", en: "It was named to pair with the other gate on the same road." },
          points: 20,
          explanation: {
            th: "ชื่อประตูเชียงเรือกเปลี่ยนเป็นประตูท่าแพชั้นใน เพื่อให้คู่กับประตูท่าแพชั้นนอกซึ่งอยู่บนถนนสายเดียวกัน",
            en: "Chiang Rueak Gate was renamed the inner Tha Phae Gate to pair with the outer Tha Phae Gate on the same road.",
          },
          evidence: "gate-names",
          sources: ["SAC-ARCH-565", "CMCITY-GATES"],
          options: [
            c("ประตูท่าแพชั้นใน", "Inner Tha Phae Gate"),
            w("ประตูท่าแพชั้นนอก", "Outer Tha Phae Gate"),
            w("ประตูช้างม่อย", "Chang Moen Gate"),
            w("ประตูสวนปรุง", "Suan Prung Gate"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ประตูท่าแพที่เห็นในปัจจุบันสร้างขึ้นใหม่ในช่วงปีใด",
            en: "In which period was the present Tha Phae Gate rebuilt?",
          },
          hint: { th: "ช่วงกลางทศวรรษ 1980", en: "The mid-1980s." },
          points: 20,
          explanation: {
            th: "เทศบาลนครเชียงใหม่และกรมศิลปากรสร้างประตูท่าแพขึ้นใหม่ในช่วง พ.ศ. 2528–2529",
            en: "Chiang Mai Municipality and the Fine Arts Department rebuilt the gate in 1985–86.",
          },
          evidence: "restoration-2528",
          sources: ["CMCITY-GATES", "UNESCO-6003"],
          options: [
            c("พ.ศ. 2528–2529", "BE 2528–2529 (1985–86)"),
            w("พ.ศ. 2436", "BE 2436 (1893)"),
            w("พ.ศ. 2478", "BE 2478 (1935)"),
            w("พ.ศ. 2566", "BE 2566 (2023)"),
          ],
        },
      ],
    },
  ],
};

// ===========================================================================
// CASE 03 — ความลับของจารึก
// ===========================================================================
const case03: SeedCase = {
  slug: "case-03-inscription",
  order: 3,
  accent: "emerald",
  xpReward: 350,
  title: { th: "ความลับของจารึก", en: "The Secret of the Inscription" },
  summary: {
    th: "จารึกประตูท่าแพถูกอ่านไม่ออกมานานหลายสิบปี และหายไปเกือบ 4 ทศวรรษก่อนถูกค้นพบซ่อนอยู่ในโครงสร้างประตู คดีนี้ให้คุณตรวจสอบเอกสาร คัดเลือกหลักฐาน และแยกข้อเท็จจริงออกจากข้อสันนิษฐาน",
    en: "The Tha Phae Gate inscription could not be read for decades and vanished for almost forty years before being found inside the gate. Examine the document, select the evidence, and separate fact from inference.",
  },
  era: { th: "พ.ศ. 2529–2566", en: "CE 1986–2023" },
  missions: [
    {
      slug: "c3-document-examination",
      title: { th: "ตรวจสอบเอกสาร", en: "Document Examination" },
      briefing: {
        th: "เอกสารต่อไปนี้คือคำถอดความบางส่วนของจารึกประตูท่าแพ ตามที่สำนักศิลปากรที่ 7 เชียงใหม่เผยแพร่ จงตรวจสอบว่าเอกสารบอกอะไรเราได้บ้าง",
        en: "This document is a partial reading of the Tha Phae Gate inscription as published by the Fine Arts Department Regional Office 7. Examine what it can tell us.",
      },
      objective: {
        th: "ตอบคำถามจากเอกสาร 5 ข้อ",
        en: "Answer five questions about the document.",
      },
      puzzleType: "document",
      xpReward: 140,
      passPercent: 50,
      questions: [
        docQuestion(
          { th: "จารึกประตูท่าแพ (ชม. 36/1) เขียนด้วยอักษรและภาษาใด", en: "In which script and language is the inscription (ชม. 36/1) written?" },
          { th: "เป็นอักษรที่ใช้ในล้านนา", en: "It is a script used in Lanna." },
          c("อักษรธรรมล้านนา ภาษาบาลี", "Lanna Tham script, Pali language"),
          [
            w("อักษรไทยสมัยสุโขทัย ภาษาไทย", "Sukhothai Thai script, Thai language"),
            w("อักษรพม่า ภาษาพม่า", "Burmese script, Burmese language"),
            w("อักษรละติน ภาษาอังกฤษ", "Latin script, English"),
          ],
          {
            th: "ระเบียนจารึกระบุว่า ชม. 36/1 เป็นอักษรธรรมล้านนา ภาษาบาลี",
            en: "The inscription record states that ชม. 36/1 is in Lanna Tham script and Pali.",
          },
          ["SAC-INS-14533"],
          "inscription-1",
        ),
        docQuestion(
          { th: "วัตถุจารึกทำจากวัสดุใด และมีรูปทรงอย่างไร", en: "What material is the inscription made of, and what is its shape?" },
          { th: "เป็นหิน ไม่ใช่โลหะหรือไม้", en: "It is stone, not metal or wood." },
          c("หินทรายสีเทา รูปหลักสี่เหลี่ยม", "Grey sandstone, a square pillar"),
          [
            w("ไม้สักแกะสลัก รูปแผ่น", "Carved teak, a flat panel"),
            w("แผ่นทองแดง รูปกลม", "A round copper plate"),
            w("อิฐเผา รูปโค้ง", "Fired brick, curved"),
          ],
          {
            th: "จารึกเป็นหลักสี่เหลี่ยมทำด้วยหินทรายสีเทา",
            en: "The inscription is a square pillar of grey sandstone.",
          },
          ["SAC-INS-14533", "SAC-CULTURIO-1206"],
          "inscription-1",
        ),
        docQuestion(
          { th: "คำว่า “อินทขีล” ในภาษาบาลีมีความหมายว่าอย่างไร", en: "What does the Pali word “Inthakhil” mean?" },
          { th: "เกี่ยวข้องกับเสาหลักและประตู", en: "It relates to a pillar and a gate." },
          c("เสาเขื่อน เสาหลักเมือง หรือธรณีประตู", "A weir post, a city pillar, or a door threshold"),
          [
            w("เสาไฟฟ้า หรือหอคอย", "A lamp post or a tower"),
            w("เรือสำเภา หรือแพไม้", "A junk or a timber raft"),
            w("ภูเขา หรือแม่น้ำ", "A mountain or a river"),
          ],
          {
            th: "“อินทขีล” เป็นภาษาบาลี แปลว่า เสาเขื่อน เสาหลักเมือง หรือธรณีประตู จึงสรุปนัยสำคัญได้ว่าจารึกหลักนี้มีความสำคัญในฐานะเสาประตูเมือง",
            en: "“Inthakhil” is Pali for a weir post, city pillar or threshold, which is why the inscription is significant as a gate pillar.",
          },
          ["FAD7-2566"],
          "inscription-1",
        ),
        docQuestion(
          {
            th: "เหตุใดจารึกด้านที่ 1 จึงไม่มีผู้อ่านได้เป็นเวลาหลายสิบปี",
            en: "Why could side 1 of the inscription not be read for decades?",
          },
          { th: "ลักษณะตัวอักษรผิดปกติจากจารึกทั่วไป", en: "The lettering is unusual compared with ordinary inscriptions." },
          c(
            "เป็นจารึกตัวกลับหัวและกลับข้างคล้ายเงาในกระจก จนกระทั่ง อ.เรณู วิชาศิลป์ เสนอวิธีอ่านใน พ.ศ. 2529",
            "The text is reversed upside-down and sideways like a mirror image, until Ajarn Renu Wichasin proposed how to read it in 1986",
          ),
          [
            w("ตัวอักษรจางจนมองไม่เห็น", "The letters had faded beyond recognition"),
            w("จารึกจมอยู่ใต้น้ำ", "The stone was submerged underwater"),
            w("เขียนด้วยรหัสลับทางทหาร", "It was written in a military cipher"),
          ],
          {
            th: "อ.เรณู วิชาศิลป์ แห่งวิทยาลัยครูเชียงใหม่ (ขณะนั้น) เสนอใน พ.ศ. 2529 ว่าเป็นจารึกตัวกลับ คล้ายเงาในกระจก จึงสามารถอ่านได้",
            en: "In 1986 Ajarn Renu Wichasin of Chiang Mai Teachers College proposed that the text was mirror-reversed, which made it readable.",
          },
          ["FAD7-2566", "SAC-INS-14533"],
          "inscription-1",
        ),
        docQuestion(
          { th: "จารึกหลักนี้ระบุศักราช (ปีที่สร้าง) หรือไม่", en: "Does the inscription carry a date?" },
          { th: "ดูจากระเบียนจารึกของศูนย์มานุษยวิทยาสิรินธร", en: "Check the SAC inscription record." },
          c("ไม่ปรากฏศักราช", "No date is given"),
          [
            w("ระบุ พ.ศ. 1839 ชัดเจน", "It clearly states BE 1839"),
            w("ระบุ พ.ศ. 2529 ชัดเจน", "It clearly states BE 2529"),
            w("ระบุ พ.ศ. 2566 ชัดเจน", "It clearly states BE 2566"),
          ],
          {
            th: "ระเบียนจารึกระบุว่า “ไม่ปรากฏศักราช”",
            en: "The inscription record states that no date is present.",
          },
          ["SAC-INS-14533"],
          "inscription-1",
        ),
      ],
    },
    {
      slug: "c3-evidence-collection",
      title: { th: "รวบรวมหลักฐาน", en: "Collecting the Evidence" },
      briefing: {
        th: "ก่อนเขียนรายงาน นักสืบต้องคัดเฉพาะหลักฐานที่เกี่ยวข้องโดยตรง และแยกข้อเท็จจริงที่ยืนยันได้ออกจากข้อที่ยังไม่ชัดเจน",
        en: "Before writing a report, a detective keeps only directly relevant evidence and separates verifiable facts from uncertain claims.",
      },
      objective: {
        th: "เลือกรายการที่ถูกต้องทั้งหมดใน 2 คำถาม",
        en: "Select every correct item in both questions.",
      },
      puzzleType: "collection",
      xpReward: 120,
      passPercent: 50,
      questions: [
        {
          type: "multi",
          prompt: {
            th: "เลือกหลักฐานที่เกี่ยวข้องโดยตรงกับ “จารึกประตูท่าแพ” (เลือกทั้งหมดที่ถูกต้อง)",
            en: "Select all evidence directly related to the Tha Phae Gate inscription.",
          },
          hint: {
            th: "เลือกสิ่งที่เป็นเอกสารหรือฐานข้อมูลของตัวจารึกเอง ไม่ใช่หลักฐานของรูปลักษณ์ประตู",
            en: "Choose records of the inscription itself, not evidence about the gate's appearance.",
          },
          points: 60,
          explanation: {
            th: "หลักฐานของจารึกได้แก่ ประกาศของสำนักศิลปากรที่ 7 ฐานข้อมูลจารึกของศมส. หนังสือจารึกล้านนาของกรมศิลปากร และทะเบียนวัตถุ ส่วนแผนที่และภาพถ่ายเป็นหลักฐานของตัวประตู",
            en: "Evidence for the inscription comprises the Regional Office 7 announcement, the SAC inscription database, the Fine Arts Department's Lanna inscription volume, and the object register. The map and photograph are evidence about the gate itself.",
          },
          evidence: "inscription-discovery",
          sources: ["FAD7-2566", "SAC-INS-14533", "FAD-LANNA-INS-2551"],
          options: [
            {
              correct: true,
              th: "ประกาศของสำนักศิลปากรที่ 7 เชียงใหม่ เรื่องการพบจารึก เมื่อ 1 พ.ย. 2566",
              en: "The Fine Arts Department Regional Office 7 announcement of the discovery, 1 Nov 2023",
            },
            {
              correct: true,
              th: "ฐานข้อมูลจารึกในประเทศไทย ของศูนย์มานุษยวิทยาสิรินธร (รายการ ชม. 36/1)",
              en: "The SAC database of inscriptions in Thailand (record ชม. 36/1)",
            },
            {
              correct: true,
              th: "หนังสือ “จารึกล้านนา ภาค 2 เล่ม 1” กรมศิลปากร พ.ศ. 2551 หน้า 115–116",
              en: "Lanna Inscriptions, Part 2 Vol. 1, Fine Arts Department 2008, pp. 115–116",
            },
            {
              correct: true,
              th: "ทะเบียนวัตถุของกองหอสมุดแห่งชาติ “ชม. 36 จารึกดวงเลข ประตูท่าแพ”",
              en: "The National Library object register entry “ชม. 36 จารึกดวงเลข ประตูท่าแพ”",
            },
            {
              th: "แผนที่เมืองนครเชียงใหม่ พ.ศ. 2436",
              en: "The 1893 map of Chiang Mai",
              fb: {
                th: "แผนที่เป็นหลักฐานของผังประตูเมือง ไม่ใช่ของตัวจารึก",
                en: "The map is evidence of the gate's layout, not of the inscription.",
              },
            },
            {
              th: "ภาพถ่ายประตูเมืองเก่าสมัยรัชกาลที่ 5",
              en: "The old photograph of a city gate from the reign of Rama V",
              fb: {
                th: "ภาพถ่ายเป็นหลักฐานของรูปลักษณ์ประตู ไม่ใช่ของตัวจารึก",
                en: "The photograph is evidence of the gate's appearance, not of the inscription.",
              },
            },
          ],
        },
        {
          type: "multi",
          prompt: {
            th: "ข้อใดเป็นข้อเท็จจริงที่ยืนยันได้จากฐานข้อมูลจารึกและประกาศของทางราชการ (เลือกทั้งหมดที่ถูกต้อง)",
            en: "Which statements are facts verifiable from the inscription database and official announcements? Select all that apply.",
          },
          hint: {
            th: "ระวังข้อที่ฟังดูน่าเชื่อแต่ไม่มีในเอกสาร เช่น เรื่องปีที่สร้าง",
            en: "Watch out for claims that sound plausible but are not in the records, such as a founding date.",
          },
          points: 60,
          explanation: {
            th: "ข้อเท็จจริงที่ยืนยันได้คือลักษณะวัตถุ การพบจารึกเมื่อ 1 พ.ย. 2566 และเนื้อหาของจารึกแต่ละด้าน ส่วนเรื่องศักราชและสถานที่เก็บรักษาเดิมไม่ตรงกับหลักฐาน",
            en: "Verifiable facts are the object's description, its discovery on 1 Nov 2023, and the content of each side. Claims about a date and its previous location are not supported.",
          },
          evidence: "inscription-1",
          sources: ["SAC-INS-14533", "FAD7-2566", "SAC-ARCH-565"],
          options: [
            {
              correct: true,
              th: "จารึก ชม. 36/1 เป็นหินทรายสีเทา อักษรธรรมล้านนา ภาษาบาลี ไม่ปรากฏศักราช",
              en: "Inscription ชม. 36/1 is grey sandstone in Lanna Tham script, Pali, without a date",
            },
            {
              correct: true,
              th: "จารึกถูกพบซ่อนอยู่ภายในโครงสร้างประตูท่าแพเมื่อวันที่ 1 พฤศจิกายน 2566",
              en: "The inscription was found inside the Tha Phae Gate structure on 1 November 2023",
            },
            {
              correct: true,
              th: "ด้านที่ 1 ของจารึกกล่าวถึงเสาอินทขิล ส่วนด้านที่ 2 เป็นตารางตัวเลขดวงชะตา",
              en: "Side 1 mentions the Inthakhil pillar; side 2 is a numerical horoscope diagram",
            },
            {
              th: "จารึกระบุปีที่สร้างประตูท่าแพไว้อย่างชัดเจน",
              en: "The inscription clearly states the year Tha Phae Gate was built",
              fb: { th: "จารึกไม่ปรากฏศักราช", en: "The inscription carries no date." },
            },
            {
              th: "จารึกถูกเก็บรักษาไว้ที่พิพิธภัณฑสถานแห่งชาติเชียงใหม่มาโดยตลอด",
              en: "The inscription had always been kept at the Chiang Mai National Museum",
              fb: {
                th: "ข้อมูลที่เคยเชื่อกันนี้ไม่ตรงกับผลการค้นพบ จารึกยังอยู่ภายในโครงสร้างประตู",
                en: "This earlier assumption was wrong: the inscription was still inside the gate structure.",
              },
            },
          ],
        },
      ],
    },
    {
      slug: "c3-historical-analysis",
      title: { th: "วิเคราะห์ประวัติศาสตร์", en: "Historical Analysis" },
      briefing: {
        th: "งานสำคัญของนักสืบประวัติศาสตร์คือแยกให้ออกว่าข้อความใดเป็นข้อเท็จจริง ข้อใดเป็นข้อสันนิษฐาน และข้อใดเป็นเรื่องเล่า รวมถึงรู้ว่าจะจัดการอย่างไรเมื่อแหล่งข้อมูลขัดแย้งกัน",
        en: "The historian-detective must separate fact, inference and tradition — and know what to do when sources disagree.",
      },
      objective: {
        th: "จัดหมวดข้อความ 6 ข้อ และตอบคำถามเรื่องแหล่งข้อมูลขัดแย้งกัน 3 ข้อ",
        en: "Classify six statements and answer three questions about conflicting sources.",
      },
      puzzleType: "analysis",
      xpReward: 140,
      passPercent: 50,
      questions: [
        {
          type: "matching",
          prompt: {
            th: "จัดข้อความแต่ละข้อเข้าหมวด: ข้อเท็จจริง / ข้อสันนิษฐาน / เรื่องเล่าและความเชื่อ",
            en: "Classify each statement as Fact, Inference, or Tradition/Legend.",
          },
          hint: {
            th: "ข้อเท็จจริงมีหลักฐานตรวจสอบได้ ข้อสันนิษฐานใช้คำว่า “สันนิษฐาน” ส่วนเรื่องเล่าเป็นตำนานหรือความเชื่อ",
            en: "Facts are verifiable, inferences are hedged (“thought to be”), traditions are legends or beliefs.",
          },
          points: 90,
          explanation: {
            th: "การติดป้ายข้อความอย่างชัดเจนช่วยให้ผู้อ่านรู้ว่าอะไรคือหลักฐาน อะไรคือการตีความ และอะไรคือความเชื่อที่สืบทอดกันมา",
            en: "Clear labels let readers see what is evidence, what is interpretation, and what is inherited belief.",
          },
          sources: ["SAC-ARCH-565", "THWIKI-GATE", "UNESCO-6003"],
          options: [
            {
              group: "fact",
              groupLabel: { th: "ข้อเท็จจริง", en: "Fact" },
              correct: true,
              th: "ประตูท่าแพชั้นในเดิมชื่อประตูเชียงเรือก",
              en: "The inner Tha Phae Gate was originally called Chiang Rueak Gate",
            },
            {
              group: "fact",
              groupLabel: { th: "ข้อเท็จจริง", en: "Fact" },
              correct: true,
              th: "ฐานกำแพงอิฐบริเวณประตูท่าแพมีอายุไม่เกินพุทธศตวรรษที่ 20 หรือหลังจากนี้",
              en: "The brick wall base at Tha Phae Gate dates no earlier than the 20th century BE",
            },
            {
              group: "inference",
              groupLabel: { th: "ข้อสันนิษฐาน", en: "Inference" },
              correct: true,
              th: "กำแพงเมืองชั้นนอก (คันดิน) สันนิษฐานว่ามีมาตั้งแต่รัชสมัยพญาติโลกราช",
              en: "The outer earthen wall is thought to date from King Tilokaraj's reign",
            },
            {
              group: "inference",
              groupLabel: { th: "ข้อสันนิษฐาน", en: "Inference" },
              correct: true,
              th: "ภาพถ่ายเก่าที่ใช้เป็นต้นแบบบูรณะ สันนิษฐานว่าเป็นประตูท่าแพชั้นนอก บริเวณวัดแสนฝาง",
              en: "The old photograph used for the restoration is thought to show the outer Tha Phae Gate near Wat Saen Fang",
            },
            {
              group: "legend",
              groupLabel: { th: "เรื่องเล่าและความเชื่อ", en: "Tradition / Legend" },
              correct: true,
              th: "พญามังรายทรงเห็นหนูขาวยักษ์เข้าไปในต้นโพธิ์ ถือเป็นนิมิตดีก่อนสร้างเมือง",
              en: "King Mangrai saw giant white rats entering a banyan tree, taken as a good omen before building the city",
            },
            {
              group: "legend",
              groupLabel: { th: "เรื่องเล่าและความเชื่อ", en: "Tradition / Legend" },
              correct: true,
              th: "ตำนานกล่าวถึงการบวงสรวงผีอารักษ์ประจำประตูเมืองทั้ง 5 ก่อนสร้างเมือง",
              en: "Tradition tells of offerings made to the guardian spirits of the five gates before the city was built",
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ภาพถ่ายเก่าที่ใช้เป็นต้นแบบในการบูรณะประตูท่าแพ ถ่ายเมื่อใด",
            en: "When was the old photograph used as the model for the restoration taken?",
          },
          hint: { th: "ลองเทียบคำตอบจากแหล่งข้อมูลหลายแห่ง", en: "Compare what different sources say." },
          points: 30,
          explanation: {
            th: "วิกิพีเดียภาษาไทยระบุ พ.ศ. 2422 วิกิพีเดียภาษาอังกฤษระบุ ค.ศ. 1899 ส่วนเทศบาลนครเชียงใหม่ระบุเพียง “สมัยรัชกาลที่ 5” เมื่อแหล่งข้อมูลไม่ตรงกัน ควรอ้างอย่างระมัดระวังและระบุแหล่งที่ใช้",
            en: "Thai Wikipedia gives BE 2422 (1879), English Wikipedia gives 1899, and Chiang Mai Municipality says only “the reign of Rama V”. When sources disagree, cite carefully and name the source used.",
          },
          evidence: "old-photo",
          sources: ["THWIKI-GATE", "ENWIKI-GATE", "CMCITY-GATES"],
          options: [
            c(
              "แหล่งข้อมูลระบุไม่ตรงกัน (พ.ศ. 2422 / ค.ศ. 1899 / “สมัยรัชกาลที่ 5”) จึงควรอ้างอย่างระมัดระวังพร้อมระบุแหล่ง",
              "Sources disagree (BE 2422 / 1899 / “reign of Rama V”), so cite cautiously and name the source",
            ),
            w("พ.ศ. 2422 ทุกแหล่งข้อมูลตรงกัน", "BE 2422 — every source agrees"),
            w("ค.ศ. 1899 ทุกแหล่งข้อมูลตรงกัน", "1899 — every source agrees"),
            w("ไม่มีภาพถ่ายเก่าดังกล่าว", "No such photograph exists"),
          ],
        },
        {
          type: "single",
          prompt: { th: "ประตูเมืองเดิมบริเวณนี้ถูกรื้อเมื่อใด", en: "When was the old gate on this site demolished?" },
          hint: { th: "คำตอบจากแต่ละแหล่งอาจไม่ตรงกัน", en: "Different sources may give different years." },
          points: 30,
          explanation: {
            th: "วิกิพีเดียระบุ พ.ศ. 2491 บทความของนิธิ เอียวศรีวงศ์ ระบุ พ.ศ. 2503 และวิกิพีเดียภาษาอังกฤษกล่าวถึงประตูแบบใหม่ใน ค.ศ. 1966–1967 ก่อนรื้อเพื่อบูรณะใหม่ พ.ศ. 2528 จึงยังสรุปปีเดียวไม่ได้",
            en: "Wikipedia gives 1948, Nidhi Eoseewong's essay gives 1960, and English Wikipedia mentions an ornamental gate of 1966–67 demolished for the 1985 restoration. No single year can be asserted.",
          },
          evidence: "wall-demolition",
          sources: ["THWIKI-GATE", "SILPA-2529", "ENWIKI-GATE"],
          options: [
            c(
              "ข้อมูลขัดแย้งกัน (พ.ศ. 2491 / พ.ศ. 2503 / ประตูแบบใหม่ พ.ศ. 2509–2510) ต้องตรวจสอบเอกสารต้นฉบับเพิ่มเติม",
              "Sources conflict (1948 / 1960 / an ornamental gate of 1966–67); original records must be checked",
            ),
            w("พ.ศ. 2491 อย่างแน่นอน", "1948, definitely"),
            w("พ.ศ. 2503 อย่างแน่นอน", "1960, definitely"),
            w("ประตูเดิมยังคงอยู่จนถึงปัจจุบัน", "The original gate still stands today"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "การที่จารึกหายไปเกือบ 4 ทศวรรษหลังการปรับปรุงประตูช่วง พ.ศ. 2529–2530 สะท้อนบทเรียนสำคัญใด",
            en: "What lesson does the inscription's disappearance for almost four decades after the 1986–87 renovation teach?",
          },
          hint: { th: "เกิดอะไรขึ้นระหว่างการเคลื่อนย้าย", en: "What happened during the move?" },
          points: 30,
          explanation: {
            th: "เมื่อมีการเคลื่อนย้ายโบราณวัตถุ ต้องบันทึกและปรับปรุงทะเบียนให้ชัดเจน เพื่อไม่ให้หลักฐานสูญหายจากความทรงจำ",
            en: "Whenever an ancient object is moved, its record must be updated so that evidence is not lost from memory.",
          },
          evidence: "inscription-discovery",
          sources: ["FAD7-2566"],
          options: [
            c(
              "ควรบันทึกและติดตามทะเบียนโบราณวัตถุทุกครั้งที่มีการเคลื่อนย้าย",
              "The register of ancient objects should be recorded and tracked whenever something is moved",
            ),
            w("ไม่ควรสร้างประตูขึ้นใหม่อีกเลย", "Gates should never be rebuilt"),
            w("จารึกไม่มีความสำคัญต่อประวัติศาสตร์เมือง", "Inscriptions are unimportant to the city's history"),
            w("ควรเก็บโบราณวัตถุไว้โดยไม่ต้องบันทึก", "Objects can be stored without documentation"),
          ],
        },
      ],
    },
  ],
};

export const CASES_A: SeedCase[] = [case01, case02, case03];
