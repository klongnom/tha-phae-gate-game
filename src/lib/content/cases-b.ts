import type { Bi } from "@/lib/format";
import type { SeedCase, SeedOption, SeedQuestion } from "./index";
import { COMPARE_SCENE, MAP_SCENE } from "./scenes";

const c = (th: string, en: string): SeedOption => ({ th, en, correct: true });
const w = (th: string, en: string): SeedOption => ({ th, en, correct: false });

const spotLabel = (id: string): Bi => {
  const found = MAP_SCENE.hotspots.find((s) => s.id === id);
  return found ? found.label : { th: id, en: id };
};

// ===========================================================================
// CASE 04 — ความจริงของประตูท่าแพ
// ===========================================================================
const case04: SeedCase = {
  slug: "case-04-truth",
  order: 4,
  accent: "navy",
  xpReward: 350,
  title: { th: "ความจริงของประตูท่าแพ", en: "The Truth of the Gate" },
  summary: {
    th: "ประตูท่าแพที่เห็นอยู่ทุกวันนี้สร้างขึ้นใหม่ใน พ.ศ. 2528–2529 แต่ยังเป็นโบราณสถานที่ขึ้นทะเบียน คดีนี้ให้คุณเรียงลำดับเวลาและเปรียบเทียบผังเก่ากับโครงสร้างปัจจุบัน",
    en: "The gate you see today was rebuilt in 1985–86, yet the site is a registered ancient monument. Order the timeline and compare the old plan with the present structure.",
  },
  era: { th: "พ.ศ. 2436–2529", en: "CE 1893–1986" },
  missions: [
    {
      slug: "c4-timeline",
      title: { th: "เรียงลำดับเวลา", en: "Timeline Puzzle" },
      briefing: {
        th: "เหตุการณ์สำคัญของกำแพงเมืองและประตูท่าแพถูกสลับลำดับมา จงเรียงจากเก่าไปใหม่",
        en: "Key events of the city wall and Tha Phae Gate have been shuffled. Put them in order from oldest to newest.",
      },
      objective: {
        th: "เรียงเหตุการณ์ 7 รายการให้ถูกลำดับ แล้วตอบคำถามสรุป 1 ข้อ",
        en: "Order seven events correctly, then answer one summary question.",
      },
      puzzleType: "timeline",
      xpReward: 140,
      passPercent: 50,
      questions: [
        {
          type: "timeline",
          prompt: {
            th: "เรียงเหตุการณ์ต่อไปนี้จากเก่าที่สุดไปใหม่ที่สุด",
            en: "Arrange these events from oldest to newest.",
          },
          hint: {
            th: "เริ่มจากการสร้างเมือง แล้วไล่ผ่านยุคพม่า การฟื้นฟูเมือง แผนที่ การขึ้นทะเบียน การบูรณะ และการค้นพบจารึก",
            en: "Start with the founding, then the revival, the map, registration, restoration and the inscription discovery.",
          },
          points: 100,
          explanation: {
            th: "ลำดับเวลาช่วยให้เห็นว่าประตูท่าแพผ่านการสร้าง บูรณะ รื้อ และสร้างใหม่หลายครั้ง จึงไม่ใช่โครงสร้างที่คงเดิมมาตั้งแต่ศตวรรษที่ 13",
            en: "The timeline shows that the gate was built, repaired, demolished and rebuilt several times; it is not a structure preserved unchanged since the 13th century.",
          },
          evidence: "restoration-2528",
          sources: ["SAC-ARCH-565", "UNESCO-6003", "THWIKI-GATE", "FAD7-2566"],
          options: [
            {
              correct: true,
              th: "พ.ศ. 1835–1839 สร้างเมืองเชียงใหม่ ขุดคูเมืองเริ่มจากแจ่งศรีภูมิ",
              en: "BE 1835–1839 (1292–96): Chiang Mai is founded; moat digging begins at Jaeng Sri Phum",
            },
            {
              correct: true,
              th: "ราวพุทธศตวรรษที่ 20–21 กำแพงเมืองชั้นนอก (คันดิน) — สันนิษฐาน",
              en: "Around the 20th–21st century BE: the outer earthen wall (inferred)",
            },
            {
              correct: true,
              th: "พ.ศ. 2339 พระเจ้ากาวิละฟื้นฟูเมืองเชียงใหม่",
              en: "BE 2339 (1796): King Kawila revives Chiang Mai",
            },
            {
              correct: true,
              th: "พ.ศ. 2436 แผนที่นครเชียงใหม่แสดงประตูท่าแพ 2 ชั้น",
              en: "BE 2436 (1893): the map of Chiang Mai shows the double Tha Phae gate",
            },
            {
              correct: true,
              th: "พ.ศ. 2478 ขึ้นทะเบียนกำแพงและคูเมืองเชียงใหม่เป็นโบราณสถาน",
              en: "BE 2478 (1935): the wall and moat are registered as ancient monuments",
            },
            {
              correct: true,
              th: "พ.ศ. 2528–2529 บูรณะประตูท่าแพขึ้นใหม่",
              en: "BE 2528–2529 (1985–86): Tha Phae Gate is rebuilt",
            },
            {
              correct: true,
              th: "1 พ.ย. 2566 ค้นพบจารึกประตูท่าแพภายในโครงสร้างประตู",
              en: "1 Nov 2023: the Tha Phae Gate inscription is found inside the gate",
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "เหตุใดจึงมีการสร้างประตูท่าแพขึ้นใหม่ในช่วง พ.ศ. 2528–2529",
            en: "Why was Tha Phae Gate rebuilt in 1985–86?",
          },
          hint: { th: "ดูคำชี้แจงของสำนักศิลปากรที่ 7 และข้อมูลของเทศบาล", en: "See the Regional Office 7 statement and the municipality's account." },
          points: 40,
          explanation: {
            th: "การสร้างใหม่เป็นการสร้างสัญลักษณ์ของกำแพงเมืองบนรากฐานหลักฐานประวัติศาสตร์และโบราณคดี รวมถึงภาพถ่ายเก่า",
            en: "The rebuilding created a symbol of the city wall based on historical and archaeological evidence, including the old photograph.",
          },
          evidence: "restoration-2528",
          sources: ["FAD-LEGAL-2561", "CMCITY-GATES"],
          options: [
            c(
              "เพื่อสร้างสัญลักษณ์ของกำแพงเมืองบนรากฐานหลักฐานประวัติศาสตร์และโบราณคดี รวมถึงภาพถ่ายเก่า",
              "To create a symbol of the city wall based on historical and archaeological evidence, including an old photograph",
            ),
            w("เพราะพม่ายกทัพเข้ามาอีกครั้ง", "Because Burmese armies invaded again"),
            w("เพราะน้ำปิงท่วมกำแพงเดิมพังทลาย", "Because the Ping River flooded and destroyed the old wall"),
            w("เพราะกำแพงเดิมถูกไฟไหม้ทั้งหมด", "Because the old wall burned down completely"),
          ],
        },
      ],
    },
    {
      slug: "c4-compare",
      title: { th: "เปรียบเทียบผังเก่ากับปัจจุบัน", en: "Old Plan vs Present Gate" },
      briefing: {
        th: "ภาพแผนภาพจำลอง 2 ภาพ: (ก) ผังประตูตามแผนที่ พ.ศ. 2436 และ (ข) โครงสร้างที่บูรณะใหม่ พ.ศ. 2528–2529 ภาพทั้งสองเป็นแผนภาพเพื่อการศึกษา ไม่ใช่ภาพถ่ายโบราณ จงคลิกจุดที่แตกต่างกัน 4 จุด",
        en: "Two schematic drawings: (A) the gate plan as shown on the 1893 map, and (B) the structure rebuilt in 1985–86. Both are educational diagrams, not historical photographs. Click the four differences.",
      },
      objective: {
        th: "คลิกจุดที่แตกต่างกัน 4 จุด แล้วตอบคำถามสรุป 2 ข้อ",
        en: "Click four differences, then answer two summary questions.",
      },
      puzzleType: "compare",
      xpReward: 140,
      passPercent: 50,
      scene: COMPARE_SCENE,
      questions: [
        {
          type: "hotspot",
          prompt: {
            th: "คลิกจุดที่แตกต่างกันระหว่างผัง พ.ศ. 2436 (ซ้าย) กับโครงสร้างที่บูรณะใหม่ (ขวา) ให้ครบ 4 จุด",
            en: "Click the four differences between the 1893 plan (left) and the rebuilt structure (right).",
          },
          hint: {
            th: "มองหาป้อม การวางตำแหน่งประตู แนวกำแพง และอายุของอิฐ",
            en: "Look for the bastion, the gate alignment, the wall line and the age of the brickwork.",
          },
          points: 100,
          explanation: {
            th: "ผัง พ.ศ. 2436 แสดงประตู 2 ชั้นวางเยื้องกันและมีป้อมยื่น ส่วนโครงสร้างปัจจุบันเป็นการสร้างใหม่ แนวกำแพงใหม่ไม่ตรงกับแนวฐานเดิมทุกจุด",
            en: "The 1893 plan shows a staggered double gate with a bastion; the present structure is a reconstruction whose wall does not follow the original base everywhere.",
          },
          evidence: "map-2436",
          sources: ["THWIKI-GATE", "SAC-ARCH-565", "CMCITY-GATES"],
          config: { scene: "compare" },
          options: [
            {
              group: "bastion",
              correct: true,
              th: "ป้อมยื่นข้างประตู",
              en: "Bastion beside the gate",
              fb: {
                th: "ความต่าง: แผนที่ พ.ศ. 2436 แสดงป้อมยื่นออกมาข้างประตูเมือง ส่วนโครงสร้างที่บูรณะใหม่ไม่มีป้อมยื่น (THWIKI-GATE; ภาพแผนภาพจำลอง)",
                en: "Difference: the 1893 map shows a bastion beside the gate; the rebuilt structure has none (THWIKI-GATE; schematic drawing).",
              },
            },
            {
              group: "stagger",
              correct: true,
              th: "ประตู 2 ชั้นวางเยื้องกัน",
              en: "Staggered double gate",
              fb: {
                th: "ความต่าง: แผนที่ พ.ศ. 2436 แสดงประตู 2 ชั้นวางตำแหน่งเยื้องกัน ซึ่งเป็นข้อมูลจากแผนที่ ไม่ใช่ลักษณะที่ยืนยันได้จากโครงสร้างปัจจุบัน (THWIKI-GATE)",
                en: "Difference: the 1893 map shows two gates set off-centre from each other — a detail known from the map, not a feature confirmed in today's structure (THWIKI-GATE).",
              },
            },
            {
              group: "alignment",
              correct: true,
              th: "แนวกำแพง",
              en: "Wall alignment",
              fb: {
                th: "ความต่าง: แนวกำแพงที่สร้างขึ้นใหม่ไม่ได้อยู่ในแนวของฐานกำแพงเดิม (SAC-ARCH-565)",
                en: "Difference: the newly built wall does not follow the alignment of the original wall base (SAC-ARCH-565).",
              },
            },
            {
              group: "bricks",
              correct: true,
              th: "เนื้ออิฐกำแพง",
              en: "Brickwork",
              fb: {
                th: "ความต่าง: กำแพงอิฐที่เห็นในปัจจุบันสร้างขึ้นใหม่ใน พ.ศ. 2528–2529 (CMCITY-GATES)",
                en: "Difference: the brickwork seen today was built in 1985–86 (CMCITY-GATES).",
              },
            },
            {
              group: "doors",
              th: "บานประตูไม้",
              en: "Wooden doors",
              fb: {
                th: "บานประตูไม้มีทั้งในภาพเก่าและปัจจุบัน จึงไม่ใช่ข้อแตกต่าง",
                en: "Wooden doors appear in both, so this is not a difference.",
              },
            },
            {
              group: "moat",
              th: "คูเมือง",
              en: "Moat",
              fb: {
                th: "คูเมืองยังอยู่ทั้งสองภาพ จึงไม่ใช่ข้อแตกต่าง",
                en: "The moat is present in both, so this is not a difference.",
              },
            },
            {
              group: "wall",
              th: "กำแพงอิฐ",
              en: "Brick wall",
              fb: {
                th: "กำแพงอิฐมีทั้งสองภาพ จึงไม่ใช่ข้อแตกต่าง",
                en: "A brick wall exists in both, so this is not a difference.",
              },
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "จากการเปรียบเทียบ ข้อใดสรุปได้ถูกต้องที่สุด",
            en: "From the comparison, which conclusion is the most accurate?",
          },
          hint: { th: "โครงสร้างปัจจุบันสร้างตามอะไร", en: "What was the present structure based on?" },
          points: 30,
          explanation: {
            th: "ประตูท่าแพปัจจุบันเป็นสิ่งก่อสร้างใหม่ตามหลักฐานภาพถ่ายและโบราณคดี ไม่ใช่ประตูดั้งเดิม และแนวกำแพงใหม่ไม่ตรงกับแนวฐานเดิมทุกจุด",
            en: "Today's gate is a reconstruction based on photographic and archaeological evidence, not the original gate, and its wall does not follow the original base everywhere.",
          },
          evidence: "excavation",
          sources: ["SAC-ARCH-565", "CMCITY-GATES"],
          options: [
            c(
              "โครงสร้างปัจจุบันเป็นสิ่งก่อสร้างใหม่ตามหลักฐานภาพถ่ายและโบราณคดี ไม่ใช่ประตูดั้งเดิม",
              "The present structure is a reconstruction based on photographic and archaeological evidence, not the original gate",
            ),
            w("โครงสร้างปัจจุบันคงเดิมมาตั้งแต่สมัยพญามังรายทุกประการ", "The present structure is unchanged since King Mangrai's time"),
            w("แผนที่ พ.ศ. 2436 แสดงว่าประตูท่าแพมีประตูเดียว", "The 1893 map shows a single Tha Phae gate"),
            w("ไม่มีหลักฐานใดบอกลักษณะของประตูในอดีต", "No evidence tells us anything about the past gate"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ข้อใดควรระบุไว้ในป้ายอธิบายโบราณสถานอย่างถูกต้อง",
            en: "What should an information plaque at the site state?",
          },
          hint: { th: "ต้องบอกทั้งปีที่สร้างใหม่และสถานะการขึ้นทะเบียน", en: "It should give both the rebuilding date and the registration status." },
          points: 30,
          explanation: {
            th: "ป้ายที่ดีควรระบุว่าเป็นการสร้างใหม่ พ.ศ. 2528–2529 ตามภาพถ่ายเก่าและหลักฐานโบราณคดี บนพื้นที่ที่ขึ้นทะเบียนเป็นโบราณสถานตั้งแต่ พ.ศ. 2478",
            en: "A good plaque says it was rebuilt in 1985–86 from an old photograph and archaeological evidence, on a site registered as an ancient monument since 1935.",
          },
          evidence: "legal-status",
          sources: ["FAD-LEGAL-2561", "SAC-ARCH-565", "PRD-TREASURY-2566"],
          options: [
            c(
              "สร้างใหม่ พ.ศ. 2528–2529 ตามภาพถ่ายเก่าและหลักฐานโบราณคดี บนพื้นที่ที่ขึ้นทะเบียนเป็นโบราณสถานตั้งแต่ พ.ศ. 2478",
              "Rebuilt in 1985–86 from an old photograph and archaeological evidence, on a site registered as an ancient monument since 1935",
            ),
            w("สร้างตั้งแต่ พ.ศ. 1839 และไม่เคยบูรณะ", "Built in 1296 and never restored"),
            w("เป็นสิ่งปลอมที่ไม่มีคุณค่าทางประวัติศาสตร์", "A fake with no historical value"),
            w("สร้างขึ้นใน พ.ศ. 2566", "Built in 2023"),
          ],
        },
      ],
    },
    {
      slug: "c4-quiz",
      title: { th: "แบบทดสอบความจริงของประตู", en: "Truth Quiz" },
      briefing: {
        th: "ทบทวนเรื่องการขึ้นทะเบียน การบูรณะ และสถานะทางกฎหมายของกำแพงเมือง",
        en: "Review registration, restoration and the legal status of the city wall.",
      },
      objective: { th: "ตอบคำถาม 5 ข้อให้ถูกต้อง", en: "Answer all five questions correctly." },
      puzzleType: "quiz",
      xpReward: 120,
      passPercent: 50,
      questions: [
        {
          type: "single",
          prompt: {
            th: "กำแพงและคูเมืองเชียงใหม่ได้รับการประกาศขึ้นทะเบียนเป็นโบราณสถานของชาติเมื่อใด",
            en: "When were Chiang Mai's wall and moat registered as ancient monuments?",
          },
          hint: { th: "ก่อนสงครามโลกครั้งที่ 2", en: "Before the Second World War." },
          points: 20,
          explanation: {
            th: "ประกาศในราชกิจจานุเบกษา เล่ม 52 หน้า 3682 วันที่ 8 มีนาคม พ.ศ. 2478",
            en: "Published in the Royal Gazette, vol. 52, p. 3682, on 8 March 1935.",
          },
          evidence: "registration",
          sources: ["SAC-ARCH-565", "PRD-TREASURY-2566"],
          options: [
            c("8 มีนาคม พ.ศ. 2478", "8 March 1935"),
            w("19 กันยายน พ.ศ. 2521", "19 September 1978"),
            w("1 พฤศจิกายน พ.ศ. 2566", "1 November 2023"),
            w("13 เมษายน พ.ศ. 2529", "13 April 1986"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "กำแพงเมือง–คูเมืองชั้นนอก ได้รับการขึ้นทะเบียนเมื่อใด",
            en: "When was the outer wall and moat registered?",
          },
          hint: { th: "หลังกำแพงชั้นในหลายสิบปี", en: "Decades after the inner wall." },
          points: 20,
          explanation: {
            th: "กำแพงเมือง–คูเมืองชั้นนอก ประกาศในราชกิจจานุเบกษา เล่ม 95 ตอนที่ 98 วันที่ 19 กันยายน พ.ศ. 2521",
            en: "The outer wall and moat were registered in the Royal Gazette, vol. 95, part 98, on 19 September 1978.",
          },
          evidence: "registration",
          sources: ["SAC-ARCH-565"],
          options: [
            c("19 กันยายน พ.ศ. 2521", "19 September 1978"),
            w("8 มีนาคม พ.ศ. 2478", "8 March 1935"),
            w("พ.ศ. 2436", "1893"),
            w("พ.ศ. 2344", "1801"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ประตูท่าแพที่สร้างใหม่ใน พ.ศ. 2528–2529 เป็นความร่วมมือของหน่วยงานใด",
            en: "Which bodies cooperated in the 1985–86 rebuilding of Tha Phae Gate?",
          },
          hint: { th: "หน่วยงานท้องถิ่นและหน่วยงานด้านศิลปากร", en: "The local authority and the national heritage agency." },
          points: 20,
          explanation: {
            th: "เทศบาลนครเชียงใหม่และกรมศิลปากรร่วมกันสร้างประตูท่าแพขึ้นใหม่",
            en: "Chiang Mai Municipality and the Fine Arts Department rebuilt the gate together.",
          },
          evidence: "restoration-2528",
          sources: ["CMCITY-GATES", "UNESCO-6003"],
          options: [
            c("เทศบาลนครเชียงใหม่และกรมศิลปากร", "Chiang Mai Municipality and the Fine Arts Department"),
            w("การท่องเที่ยวแห่งประเทศไทยเพียงหน่วยงานเดียว", "The Tourism Authority of Thailand alone"),
            w("รัฐบาลพม่าและรัฐบาลไทย", "The governments of Burma and Thailand"),
            w("บริษัทเอกชนในจังหวัดเชียงใหม่", "Private companies in Chiang Mai"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "แม้กำแพงบริเวณประตูท่าแพจะสร้างใหม่ใน พ.ศ. 2528 แต่มีสถานะทางกฎหมายอย่างไร",
            en: "Although the wall at Tha Phae Gate was rebuilt in 1985, what is its legal status?",
          },
          hint: { th: "ดูคำชี้แจงของสำนักศิลปากรที่ 7", en: "See the statement by Regional Office 7." },
          points: 20,
          explanation: {
            th: "สำนักศิลปากรที่ 7 ชี้แจงว่ากำแพงเมืองบริเวณประตูท่าแพยังเป็นโบราณสถานที่ขึ้นทะเบียนแล้ว การทำให้เสียหายมีโทษตาม พ.ร.บ. โบราณสถานฯ",
            en: "Regional Office 7 states that the wall is still a registered ancient monument and that damaging it is punishable under the Ancient Monuments Act.",
          },
          evidence: "legal-status",
          sources: ["FAD-LEGAL-2561"],
          options: [
            c("ยังเป็นโบราณสถานที่ขึ้นทะเบียนแล้ว การทำให้เสียหายมีโทษตามกฎหมาย", "It remains a registered ancient monument; damaging it is punishable by law"),
            w("ไม่มีสถานะทางกฎหมายใด ๆ", "It has no legal status"),
            w("เป็นเพียงอาคารสาธารณะทั่วไป", "It is just an ordinary public building"),
            w("ถูกถอดออกจากทะเบียนโบราณสถานแล้ว", "It has been removed from the register"),
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ตามข้อมูลของวิกิพีเดีย อิฐจากกำแพงเมืองที่ถูกรื้อถูกนำไปใช้ที่ใด",
            en: "According to Wikipedia, what happened to the bricks from the demolished city wall?",
          },
          hint: { th: "เกี่ยวข้องกับค่ายทหารแห่งหนึ่ง", en: "It involves a military camp." },
          points: 20,
          explanation: {
            th: "วิกิพีเดียภาษาไทยระบุว่าอิฐจากกำแพงเมืองที่ถูกรื้อถูกนำไปสร้างรั้วของค่ายกาวิละ (เป็นข้อมูลจากแหล่งรอง ควรตรวจสอบเพิ่มเติม)",
            en: "Thai Wikipedia states that bricks from the demolished wall were used for the fence of Kawila Camp (a secondary-source claim that deserves further checking).",
          },
          sources: ["THWIKI-WALL"],
          options: [
            c("สร้างรั้วของค่ายกาวิละ", "Used for the fence of Kawila Camp"),
            w("สร้างสะพานนวรัฐ", "Used for Nawarat Bridge"),
            w("นำไปทิ้งในแม่น้ำปิง", "Dumped into the Ping River"),
            w("ส่งออกไปต่างประเทศ", "Exported abroad"),
          ],
        },
      ],
    },
  ],
};

// ===========================================================================
// CASE 05 — ผู้พิทักษ์มรดก
// ===========================================================================
const scenario = (
  prompt: Bi,
  hint: Bi,
  best: SeedOption,
  others: SeedOption[],
  explanation: Bi,
  sources: string[],
  evidence?: string,
): SeedQuestion => ({
  type: "single",
  prompt,
  hint,
  points: 30,
  explanation,
  sources,
  evidence,
  options: [best, ...others],
});

const case05: SeedCase = {
  slug: "case-05-guardian",
  order: 5,
  accent: "gold",
  xpReward: 400,
  title: { th: "ผู้พิทักษ์มรดก", en: "Guardian of Heritage" },
  summary: {
    th: "เมื่อรู้ความจริงของประตูท่าแพแล้ว คำถามสำคัญคือเราจะดูแลมรดกนี้อย่างไร คดีสุดท้ายให้คุณตัดสินใจในสถานการณ์จริงและวางแผนการอนุรักษ์",
    en: "Once you know the truth about the gate, the real question is how to care for this heritage. The final case asks you to decide in realistic situations and plan conservation.",
  },
  era: { th: "ปัจจุบัน", en: "Present day" },
  missions: [
    {
      slug: "c5-decision",
      title: { th: "ตัดสินใจ", en: "Decision Making" },
      briefing: {
        th: "ในฐานะนักสืบและพลเมือง คุณต้องตัดสินใจในสถานการณ์ที่เกี่ยวกับมรดกของเมือง เลือกทางที่ดีที่สุดและอธิบายได้ว่าเพราะเหตุใด",
        en: "As detective and citizen, decide in situations involving the city's heritage. Choose the best course and be able to explain why.",
      },
      objective: { th: "เลือกทางเลือกที่เหมาะสมที่สุดใน 4 สถานการณ์", en: "Choose the best option in four situations." },
      puzzleType: "decision",
      xpReward: 140,
      passPercent: 50,
      questions: [
        scenario(
          {
            th: "คุณเห็นนักท่องเที่ยวกำลังจะใช้สีสเปรย์เขียนข้อความบนกำแพงเมืองบริเวณประตูท่าแพ คุณจะทำอย่างไร",
            en: "You see a tourist about to spray-paint the city wall at Tha Phae Gate. What do you do?",
          },
          { th: "คิดถึงทั้งการป้องกันความเสียหายและการให้ความรู้", en: "Think of preventing damage and of informing." },
          c(
            "เข้าไปเตือนอย่างสุภาพ อธิบายว่าเป็นโบราณสถานที่ขึ้นทะเบียน และแจ้งเจ้าหน้าที่ให้ช่วยดูแล",
            "Politely intervene, explain that it is a registered ancient monument, and notify the authorities",
          ),
          [
            {
              th: "ปล่อยไว้ เพราะกำแพงสร้างใหม่ไม่ใช่ของเก่า",
              en: "Do nothing, since the wall is a modern reconstruction",
              fb: {
                th: "กำแพงเป็นโบราณสถานที่ขึ้นทะเบียน การทำลายมีโทษตามกฎหมาย และเป็นการทำลายมรดกของเมือง",
                en: "The wall is a registered ancient monument; damaging it is an offence and harms the city's heritage.",
              },
            },
            {
              th: "ถ่ายคลิปประจานในโซเชียลมีเดียโดยไม่เข้าไปเตือน",
              en: "Film and shame the person online without intervening",
              fb: {
                th: "การประจานไม่ได้ช่วยหยุดความเสียหายที่กำลังจะเกิดขึ้น",
                en: "Public shaming does not stop the damage about to happen.",
              },
            },
            {
              th: "เข้าไปยึดสีสเปรย์ด้วยกำลัง",
              en: "Seize the spray can by force",
              fb: {
                th: "การใช้กำลังอาจสร้างความขัดแย้งและไม่ปลอดภัย ควรเตือนและแจ้งเจ้าหน้าที่",
                en: "Using force risks conflict and danger; warn and notify the authorities instead.",
              },
            },
          ],
          {
            th: "กำแพงเมืองบริเวณประตูท่าแพเป็นโบราณสถานที่ขึ้นทะเบียน การทำให้เสียหายมีโทษตาม พ.ร.บ. โบราณสถานฯ การเตือนและแจ้งเจ้าหน้าที่จึงเป็นทางที่เหมาะสม",
            en: "The wall at Tha Phae Gate is a registered ancient monument and damage is punishable under the Ancient Monuments Act, so warning and notifying the authorities is the right course.",
          },
          ["FAD-LEGAL-2561"],
          "legal-status",
        ),
        scenario(
          {
            th: "มีโครงการก่อสร้างในเขตกำแพงเมือง–คูเมือง ซึ่งเป็นโบราณสถานที่ขึ้นทะเบียน คุณควรแนะนำอย่างไร",
            en: "A construction project is proposed inside the registered wall-and-moat zone. What do you advise?",
          },
          { th: "ต้องดูขอบเขตโบราณสถานและหน่วยงานที่รับผิดชอบ", en: "Check the monument boundary and the responsible agency." },
          c(
            "ตรวจสอบขอบเขตโบราณสถานและปรึกษากรมศิลปากรก่อนเริ่มงาน",
            "Check the monument boundary and consult the Fine Arts Department before starting",
          ),
          [
            {
              th: "เริ่มก่อสร้างได้ทันทีเพราะเป็นที่ดินเอกชน",
              en: "Start immediately because the land is privately owned",
              fb: {
                th: "การอยู่ในเขตโบราณสถานที่ขึ้นทะเบียนต้องได้รับการพิจารณาจากกรมศิลปากรก่อน",
                en: "Work inside a registered monument zone must be reviewed by the Fine Arts Department.",
              },
            },
            {
              th: "รื้อกำแพงออกเพื่อให้ก่อสร้างสะดวกขึ้น",
              en: "Remove the wall to make construction easier",
              fb: { th: "เป็นการทำลายโบราณสถานและมีโทษตามกฎหมาย", en: "This destroys an ancient monument and is punishable." },
            },
            {
              th: "ทำงานตอนกลางคืนเพื่อไม่ให้มีคนเห็น",
              en: "Work at night so nobody notices",
              fb: { th: "ไม่ใช่แนวทางที่ถูกต้องและเสี่ยงต่อการทำลายหลักฐาน", en: "This is not a legitimate approach and risks destroying evidence." },
            },
          ],
          {
            th: "การก่อสร้างในเขตโบราณสถานที่ขึ้นทะเบียนต้องตรวจสอบขอบเขตและได้รับอนุญาตหรือคำแนะนำจากกรมศิลปากรก่อน",
            en: "Construction in a registered monument zone requires checking the boundary and obtaining approval or guidance from the Fine Arts Department.",
          },
          ["SAC-ARCH-565", "FAD-LEGAL-2561"],
          "registration",
        ),
        scenario(
          {
            th: "ระหว่างงานขุดพบชิ้นส่วนหินที่มีตัวอักษรโบราณ คุณควรทำอย่างไร",
            en: "During excavation you uncover a stone fragment with ancient lettering. What should you do?",
          },
          { th: "หลักฐานต้องถูกบันทึกในสภาพเดิมก่อนเคลื่อนย้าย", en: "Evidence must be recorded in place before it is moved." },
          c(
            "หยุดงานในบริเวณนั้น บันทึกตำแหน่งและสภาพ แล้วแจ้งสำนักศิลปากรที่ 7 หรือกรมศิลปากร",
            "Stop work there, record its position and condition, and notify the Fine Arts Department",
          ),
          [
            {
              th: "นำกลับบ้านไปเก็บไว้เป็นของที่ระลึก",
              en: "Take it home as a souvenir",
              fb: { th: "เป็นการทำลายบริบทของหลักฐานและผิดกฎหมาย", en: "This destroys the evidence's context and is illegal." },
            },
            {
              th: "ขุดต่อไปโดยไม่ต้องสนใจ",
              en: "Carry on digging without concern",
              fb: { th: "อาจทำลายหลักฐานที่ยังไม่ได้บันทึก", en: "This may destroy unrecorded evidence." },
            },
            {
              th: "ล้างหินด้วยน้ำยาเคมีแรง ๆ ให้ตัวอักษรชัดขึ้น",
              en: "Clean it with harsh chemicals to make the letters clearer",
              fb: { th: "อาจทำลายพื้นผิวและร่องรอยสำคัญของวัตถุ", en: "This may damage the surface and important traces." },
            },
          ],
          {
            th: "การพบโบราณวัตถุโดยบังเอิญควรหยุดงาน บันทึกตำแหน่งและสภาพ และแจ้งหน่วยงานที่รับผิดชอบ เพื่อให้ผู้เชี่ยวชาญเข้าตรวจสอบ",
            en: "A chance find should stop work, be recorded in position and condition, and be reported so specialists can examine it.",
          },
          ["FAD7-2566"],
          "inscription-discovery",
        ),
        scenario(
          {
            th: "เพื่อนบอกว่า “ประตูท่าแพสร้างใหม่ ไม่ใช่ของเก่า ไม่ต้องอนุรักษ์” คุณจะตอบอย่างไร",
            en: "A friend says: “Tha Phae Gate is a modern rebuild, not old, so there's nothing to protect.” How do you reply?",
          },
          { th: "สถานะทางกฎหมายและคุณค่าในการสื่อความหมาย", en: "Legal status and its value as a symbol." },
          c(
            "อธิบายว่าเป็นสิ่งก่อสร้างใหม่บนพื้นที่โบราณสถานที่ขึ้นทะเบียน และมีคุณค่าในการสื่อความหมายของเมือง จึงควรดูแลรักษา",
            "Explain that it is a reconstruction on a registered ancient monument site and a symbol of the city, so it deserves care",
          ),
          [
            {
              th: "เห็นด้วย เพราะของใหม่ไม่มีคุณค่า",
              en: "Agree — new things have no value",
              fb: {
                th: "คุณค่าของมรดกไม่ได้ขึ้นกับอายุเพียงอย่างเดียว แต่รวมถึงความหมายและหลักฐานที่อ้างอิง",
                en: "Heritage value is not only about age; it includes meaning and the evidence it is based on.",
              },
            },
            {
              th: "บอกว่าประตูนี้สร้างตั้งแต่สมัยพญามังราย ไม่เคยสร้างใหม่",
              en: "Claim it was built by King Mangrai and never rebuilt",
              fb: { th: "ไม่ตรงกับหลักฐาน ประตูปัจจุบันสร้างใหม่ใน พ.ศ. 2528–2529", en: "That contradicts the evidence: the present gate was built in 1985–86." },
            },
            {
              th: "เปลี่ยนเรื่องคุย",
              en: "Change the subject",
              fb: { th: "การให้ความรู้ที่ถูกต้องช่วยให้คนเข้าใจและช่วยดูแลมรดก", en: "Correct information helps people understand and protect heritage." },
            },
          ],
          {
            th: "ประตูท่าแพเป็นการสร้างใหม่ที่อ้างอิงหลักฐาน บนพื้นที่โบราณสถานที่ขึ้นทะเบียนตั้งแต่ พ.ศ. 2478 จึงมีทั้งคุณค่าในการสื่อความหมายและความคุ้มครองทางกฎหมาย",
            en: "The gate is an evidence-based reconstruction on a site registered since 1935, so it has both interpretive value and legal protection.",
          },
          ["FAD-LEGAL-2561", "CMCITY-GATES"],
          "legal-status",
        ),
      ],
    },
    {
      slug: "c5-conservation",
      title: { th: "สถานการณ์การอนุรักษ์", en: "Conservation Scenarios" },
      briefing: {
        th: "การอนุรักษ์ที่ดีต้องอาศัยผู้เชี่ยวชาญ การบันทึกหลักฐาน และการเลือกวิธีที่รบกวนของเดิมให้น้อยที่สุด",
        en: "Good conservation needs specialists, documentation, and the least intrusive method.",
      },
      objective: { th: "เลือกแนวทางการอนุรักษ์ที่เหมาะสมใน 3 สถานการณ์", en: "Choose the right conservation approach in three situations." },
      puzzleType: "conservation",
      xpReward: 140,
      passPercent: 50,
      questions: [
        scenario(
          {
            th: "กำแพงอิฐมีต้นไม้ขึ้นและรากแทรกในเนื้ออิฐ ควรจัดการอย่างไร",
            en: "Trees are growing on the brick wall with roots penetrating the masonry. How should this be handled?",
          },
          { th: "ใครควรเป็นผู้ดำเนินการ และควรบันทึกอะไรก่อน", en: "Who should act, and what should be recorded first?" },
          c(
            "บันทึกสภาพ ประเมินความเสี่ยง และให้ผู้เชี่ยวชาญดำเนินการภายใต้การกำกับของกรมศิลปากร โดยรบกวนโครงสร้างเดิมให้น้อยที่สุด",
            "Document the condition, assess the risk, and have specialists act under Fine Arts Department supervision with minimal intervention",
          ),
          [
            {
              th: "ฉีกต้นไม้ออกแล้วฉาบปูนทับทั้งหมด",
              en: "Rip out the plants and plaster everything over",
              fb: { th: "การฉาบปูนทับทำลายร่องรอยของอิฐเดิมและหลักฐานทางโบราณคดี", en: "Plastering over destroys the original brickwork and archaeological evidence." },
            },
            {
              th: "ปล่อยทิ้งไว้โดยไม่ต้องทำอะไร",
              en: "Leave it entirely alone",
              fb: { th: "รากไม้อาจทำให้โครงสร้างเสียหายมากขึ้นเรื่อย ๆ", en: "Roots can cause progressive structural damage." },
            },
            {
              th: "ใช้สารเคมีกำจัดวัชพืชเข้มข้นฉีดพ่นทั่วกำแพง",
              en: "Spray the whole wall with concentrated herbicide",
              fb: { th: "สารเคมีอาจทำลายเนื้ออิฐและสิ่งแวดล้อม", en: "Chemicals may damage the brick and the environment." },
            },
          ],
          {
            th: "การอนุรักษ์โบราณสถานต้องเริ่มจากการบันทึกสภาพ และดำเนินการโดยผู้เชี่ยวชาญภายใต้การกำกับของกรมศิลปากร โดยเลือกวิธีที่รบกวนโครงสร้างเดิมน้อยที่สุด",
            en: "Conservation begins with documentation and is carried out by specialists under Fine Arts Department supervision, choosing the least intrusive method.",
          },
          ["UNESCO-6003", "SAC-ARCH-565"],
          "legal-status",
        ),
        scenario(
          {
            th: "บานประตูไม้ของประตูท่าแพเริ่มผุพัง ควรอนุรักษ์อย่างไร",
            en: "The wooden doors of Tha Phae Gate are beginning to decay. How should they be conserved?",
          },
          { th: "รักษาของเดิมไว้ให้มากที่สุด และบันทึกก่อน–หลัง", en: "Keep as much original material as possible and document before and after." },
          c(
            "อนุรักษ์ไม้เดิมให้มากที่สุด ใช้วัสดุที่เข้ากันได้และย้อนกลับได้ พร้อมบันทึกสภาพก่อนและหลัง",
            "Conserve as much original timber as possible using compatible, reversible materials, documenting before and after",
          ),
          [
            {
              th: "เปลี่ยนเป็นบานประตูเหล็กทั้งหมด",
              en: "Replace everything with steel doors",
              fb: { th: "ทำลายเอกลักษณ์และหลักฐานของบานประตูไม้", en: "This destroys the character and evidence of the wooden doors." },
            },
            {
              th: "ทาสีทับหนา ๆ หลายชั้นโดยไม่ต้องตรวจสอบสภาพ",
              en: "Apply many thick coats of paint without inspection",
              fb: { th: "การทาสีทับโดยไม่ตรวจสอบอาจปิดบังและเร่งการผุพัง", en: "Painting over without inspection can hide and accelerate decay." },
            },
            {
              th: "ถอดบานประตูออกแล้วนำไปเก็บในโกดัง",
              en: "Remove the doors and store them in a warehouse",
              fb: { th: "ทำให้ประตูสูญเสียองค์ประกอบสำคัญ และไม่ได้รับการดูแลอย่างเหมาะสม", en: "The gate loses a key element and the doors may not be properly cared for." },
            },
          ],
          {
            th: "หลักการอนุรักษ์คือรักษาของเดิมให้มากที่สุด ใช้วัสดุที่เข้ากันได้และย้อนกลับได้ และบันทึกสภาพก่อนและหลังการดำเนินการ",
            en: "Conservation keeps as much original material as possible, uses compatible and reversible materials, and documents the condition before and after.",
          },
          ["UNESCO-6003"],
          "wooden-doors",
        ),
        scenario(
          {
            th: "ต้องการจัดงานเทศกาลขนาดใหญ่บริเวณข่วงประตูท่าแพ ควรวางแผนอย่างไร",
            en: "A large festival is planned at Tha Phae Gate square. How should it be planned?",
          },
          { th: "ใครมีส่วนเกี่ยวข้อง และต้องระวังอะไร", en: "Who should be involved, and what must be protected?" },
          c(
            "วางแผนร่วมกับเทศบาลและกรมศิลปากร กำหนดพื้นที่ห้ามติดตั้งโครงสร้างบนตัวกำแพง และติดตามผลกระทบหลังงาน",
            "Plan with the municipality and the Fine Arts Department, keep structures off the wall itself, and monitor impacts afterwards",
          ),
          [
            {
              th: "ติดตั้งเวทีและป้ายโฆษณาบนตัวกำแพงเพื่อความสวยงาม",
              en: "Fix stages and billboards directly onto the wall",
              fb: { th: "การยึดโครงสร้างบนกำแพงทำให้โบราณสถานเสียหาย", en: "Fixing structures to the wall damages the monument." },
            },
            {
              th: "จัดงานโดยไม่ต้องแจ้งหน่วยงานใด",
              en: "Hold the event without informing anyone",
              fb: { th: "เขตโบราณสถานที่ขึ้นทะเบียนต้องมีการประสานงานและขออนุญาต", en: "A registered monument zone requires coordination and permission." },
            },
            {
              th: "ปิดกั้นกำแพงไม่ให้ประชาชนเข้าชมตลอดไป",
              en: "Fence off the wall from the public permanently",
              fb: { th: "มรดกควรเข้าถึงได้อย่างเหมาะสมควบคู่กับการดูแล", en: "Heritage should remain appropriately accessible alongside protection." },
            },
          ],
          {
            th: "การใช้พื้นที่โบราณสถานเพื่อจัดงานต้องประสานกับเทศบาลและกรมศิลปากร กำหนดมาตรการไม่ให้โครงสร้างกระทบตัวกำแพง และติดตามผลกระทบ",
            en: "Events at the monument need coordination with the municipality and the Fine Arts Department, measures to keep structures off the wall, and follow-up monitoring.",
          },
          ["UNESCO-6003", "CMCITY-GATES"],
          "legal-status",
        ),
      ],
    },
    {
      slug: "c5-final-challenge",
      title: { th: "ภารกิจตัดสิน", en: "Final Challenge" },
      briefing: {
        th: "ภารกิจสุดท้ายรวมทุกทักษะ: อ่านแผนผัง ระบุสถานะของประตู เชื่อมโยงคำศัพท์ คัดแยกข้อเท็จจริง และสรุปคำตัดสินของคดี",
        en: "The final mission combines every skill: read the plan, state the gate's status, link terms, sort facts, and deliver the verdict.",
      },
      objective: {
        th: "ผ่าน 5 ขั้นตอนเพื่อปิดคดีและรับประกาศนียบัตร",
        en: "Complete five steps to close the case and earn your certificate.",
      },
      puzzleType: "final",
      xpReward: 200,
      passPercent: 60,
      scene: MAP_SCENE,
      questions: [
        {
          type: "hotspot",
          prompt: {
            th: "ขั้นที่ 1: คลิกตำแหน่ง “ประตูท่าแพชั้นใน” บนแผนผัง",
            en: "Step 1: Click the inner Tha Phae Gate on the plan.",
          },
          hint: { th: "กำแพงเมืองชั้นในด้านทิศตะวันออก", en: "The east side of the inner wall." },
          points: 20,
          explanation: {
            th: "ประตูท่าแพชั้นในอยู่บนกำแพงเมืองชั้นในด้านทิศตะวันออก",
            en: "The inner Tha Phae Gate is on the eastern side of the inner wall.",
          },
          sources: ["SAC-ARCH-565"],
          config: { scene: "map" },
          options: [
            {
              group: "gate-inner",
              correct: true,
              th: spotLabel("gate-inner").th,
              en: spotLabel("gate-inner").en,
              fb: { th: "ถูกต้อง", en: "Correct" },
            },
            {
              group: "gate-outer",
              th: spotLabel("gate-outer").th,
              en: spotLabel("gate-outer").en,
              fb: { th: "นี่คือประตูท่าแพชั้นนอก", en: "This is the outer Tha Phae Gate." },
            },
            {
              group: "gate-chiangmai",
              th: spotLabel("gate-chiangmai").th,
              en: spotLabel("gate-chiangmai").en,
              fb: { th: "นี่คือประตูเชียงใหม่", en: "This is Chiang Mai Gate." },
            },
            {
              group: "gate-changphuak",
              th: spotLabel("gate-changphuak").th,
              en: spotLabel("gate-changphuak").en,
              fb: { th: "นี่คือประตูช้างเผือก", en: "This is Chang Phueak Gate." },
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ขั้นที่ 2: ข้อใดอธิบายสถานะของประตูท่าแพได้ถูกต้องที่สุด",
            en: "Step 2: Which statement best describes the status of Tha Phae Gate?",
          },
          hint: { th: "สร้างใหม่เมื่อใด และอยู่บนพื้นที่แบบใด", en: "When was it rebuilt, and on what kind of site?" },
          points: 20,
          explanation: {
            th: "ประตูท่าแพปัจจุบันเป็นสิ่งก่อสร้างใหม่ใน พ.ศ. 2528–2529 บนพื้นที่โบราณสถานที่ขึ้นทะเบียน สร้างตามหลักฐานภาพถ่ายและโบราณคดี",
            en: "The present gate is a 1985–86 reconstruction on a registered ancient monument site, based on photographic and archaeological evidence.",
          },
          evidence: "restoration-2528",
          sources: ["CMCITY-GATES", "FAD-LEGAL-2561"],
          options: [
            c(
              "สิ่งก่อสร้างใหม่ (พ.ศ. 2528–2529) บนพื้นที่โบราณสถานที่ขึ้นทะเบียน สร้างตามหลักฐานภาพถ่ายและโบราณคดี",
              "A reconstruction (1985–86) on a registered ancient monument site, based on photographic and archaeological evidence",
            ),
            w("โบราณสถานดั้งเดิมที่สร้างตั้งแต่ พ.ศ. 1839 และไม่เคยเปลี่ยนแปลง", "The original monument built in 1296 and never altered"),
            w("อาคารสมัยใหม่ที่ไม่มีความเกี่ยวข้องกับประวัติศาสตร์", "A modern building with no historical connection"),
            w("สิ่งปลอมที่สร้างขึ้นใน พ.ศ. 2566", "A fake built in 2023"),
          ],
        },
        {
          type: "matching",
          prompt: {
            th: "ขั้นที่ 3: จับคู่คำศัพท์กับความหมาย",
            en: "Step 3: Match each term with its meaning.",
          },
          hint: { th: "คำหนึ่งเป็นภาษาบาลี อีกคำเป็นชื่อประตู และอีกคำเป็นชื่อมุมเมือง", en: "One is Pali, one is a gate name, one is a corner bastion." },
          points: 30,
          explanation: {
            th: "คำศัพท์สำคัญสามคำนี้เชื่อมโยงจารึก ชื่อประตู และผังเมืองเข้าด้วยกัน",
            en: "These three terms connect the inscription, the gate's name and the city plan.",
          },
          sources: ["FAD7-2566", "SAC-ARCH-565"],
          options: [
            {
              group: "inthakhil",
              groupLabel: { th: "อินทขีล", en: "Inthakhil" },
              correct: true,
              th: "เสาหลักเมือง หรือธรณีประตู (ภาษาบาลี)",
              en: "City pillar or door threshold (Pali)",
            },
            {
              group: "chiangrueak",
              groupLabel: { th: "ประตูเชียงเรือก", en: "Chiang Rueak Gate" },
              correct: true,
              th: "ชื่อเดิมของประตูท่าแพชั้นใน",
              en: "The original name of the inner Tha Phae Gate",
            },
            {
              group: "sriphum",
              groupLabel: { th: "แจ่งศรีภูมิ", en: "Jaeng Sri Phum" },
              correct: true,
              th: "มุมกำแพงเมืองด้านตะวันออกเฉียงเหนือ จุดเริ่มการขุดคูเมือง",
              en: "The north-east corner bastion, where moat digging began",
            },
          ],
        },
        {
          type: "multi",
          prompt: {
            th: "ขั้นที่ 4: เลือกข้อความที่เป็นข้อเท็จจริงที่มีแหล่งอ้างอิงรองรับ (เลือกทั้งหมดที่ถูกต้อง)",
            en: "Step 4: Select every statement that is a fact supported by a source.",
          },
          hint: { th: "ระวังข้อที่กล่าวเกินหลักฐาน", en: "Beware of claims that go beyond the evidence." },
          points: 30,
          explanation: {
            th: "ข้อเท็จจริงที่มีแหล่งอ้างอิง ได้แก่ ชื่อเดิมของประตู การขึ้นทะเบียน พ.ศ. 2478 และการไม่ปรากฏศักราชของจารึก ส่วนข้อที่กล่าวว่าโครงสร้างคงเดิมหรือระบุปีภาพถ่ายอย่างแน่นอนเกินกว่าหลักฐาน",
            en: "Supported facts are the gate's original name, the 1935 registration and the inscription's lack of a date. Claims that the structure is unchanged or that the photo's year is certain go beyond the evidence.",
          },
          sources: ["SAC-ARCH-565", "SAC-INS-14533", "THWIKI-GATE"],
          options: [
            { correct: true, th: "ประตูท่าแพชั้นในเดิมชื่อประตูเชียงเรือก", en: "The inner Tha Phae Gate was originally called Chiang Rueak Gate" },
            { correct: true, th: "กำแพงและคูเมืองเชียงใหม่ขึ้นทะเบียนเป็นโบราณสถานเมื่อ พ.ศ. 2478", en: "Chiang Mai's wall and moat were registered as ancient monuments in 1935" },
            { correct: true, th: "จารึกประตูท่าแพ ชม. 36/1 ไม่ปรากฏศักราช", en: "The Tha Phae Gate inscription ชม. 36/1 bears no date" },
            {
              th: "ประตูท่าแพที่เห็นอยู่สร้างตั้งแต่สมัยพญามังรายและคงเดิมทุกประการ",
              en: "The gate seen today was built by King Mangrai and is completely unchanged",
              fb: { th: "โครงสร้างปัจจุบันสร้างใหม่ใน พ.ศ. 2528–2529", en: "The present structure was built in 1985–86." },
            },
            {
              th: "ภาพถ่ายเก่าที่ใช้เป็นต้นแบบถ่ายเมื่อ พ.ศ. 2422 อย่างแน่นอน",
              en: "The old photograph used as the model was definitely taken in 1879",
              fb: { th: "แหล่งข้อมูลระบุปีไม่ตรงกัน", en: "Sources disagree on the year." },
            },
          ],
        },
        {
          type: "single",
          prompt: {
            th: "ขั้นที่ 5 — คำตัดสิน: จากหลักฐานทั้งหมด “ประตูท่าแพ” ในปัจจุบันควรถูกอธิบายว่าอย่างไร",
            en: "Step 5 — Verdict: based on all the evidence, how should today's Tha Phae Gate be described?",
          },
          hint: { th: "รวมทั้งความจริงทางประวัติศาสตร์และหน้าที่ในปัจจุบัน", en: "Combine historical truth with its present role." },
          points: 30,
          explanation: {
            th: "ประตูท่าแพเป็นการสร้างใหม่ตามหลักฐานบนพื้นที่ประวัติศาสตร์ที่ขึ้นทะเบียน เป็นทั้งสัญลักษณ์ของเมืองและมรดกที่ต้องดูแลรักษา",
            en: "Tha Phae Gate is an evidence-based reconstruction on a registered historic site — both a symbol of the city and heritage to be cared for.",
          },
          evidence: "legal-status",
          sources: ["CMCITY-GATES", "SAC-ARCH-565", "FAD-LEGAL-2561", "FAD7-2566"],
          options: [
            c(
              "การสร้างใหม่ตามหลักฐานบนพื้นที่ประวัติศาสตร์ที่ขึ้นทะเบียน เป็นทั้งสัญลักษณ์ของเมืองและมรดกที่ต้องดูแลรักษา",
              "An evidence-based reconstruction on a registered historic site — both a symbol of the city and heritage to be protected",
            ),
            w("ของปลอมที่ควรถูกรื้อทิ้ง", "A fake that should be demolished"),
            w("โบราณสถานดั้งเดิมที่ไม่เคยผ่านการบูรณะ", "An original monument that was never restored"),
            w("สิ่งก่อสร้างที่ไม่มีใครรู้ที่มา", "A structure whose origin nobody knows"),
          ],
        },
      ],
    },
  ],
};

export const CASES_B: SeedCase[] = [case04, case05];
