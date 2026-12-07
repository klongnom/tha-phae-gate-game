"use client";

import type { SceneConfig } from "@/lib/content";
import { pick, type Lang } from "@/lib/format";

// ---------------------------------------------------------------------------
// Interactive scenes. All three are authored SVG drawings (educational
// illustrations / schematics, not historical photographs). Hot-spot rectangles
// come from the database (puzzles.config) so the admin can adjust them.
// ---------------------------------------------------------------------------

type SceneProps = {
  scene: SceneConfig;
  lang: Lang;
  found: string[];
  onHotspot: (id: string) => void;
  disabled?: boolean;
  hint?: boolean;
  selected?: string | null;
};

export function SceneView(props: SceneProps) {
  if (props.scene.kind === "wall") return <WallScene {...props} />;
  if (props.scene.kind === "map") return <MapScene {...props} />;
  return <CompareScene {...props} />;
}

type Rect = { x: number; y: number; w: number; h: number };

function rectOf(scene: SceneConfig, id: string): Rect {
  const h = scene.hotspots.find((s) => s.id === id);
  return h ? { x: h.x, y: h.y, w: h.w, h: h.h } : { x: 0, y: 0, w: 0, h: 0 };
}

function HotspotLayer({ scene, lang, found, onHotspot, disabled, hint, selected }: SceneProps) {
  return (
    <g>
      {scene.hotspots.map((h) => {
        const isFound = found.includes(h.id);
        const isSel = selected === h.id;
        return (
          <g key={h.id}>
            {hint && !isFound && (
              <rect x={h.x - 10} y={h.y - 10} width={h.w + 20} height={h.h + 20} rx="10" fill="none" stroke="#e2c170" strokeWidth="3" strokeDasharray="7 6" className="animate-pulse" />
            )}
            {isFound && <rect x={h.x - 4} y={h.y - 4} width={h.w + 8} height={h.h + 8} rx="8" fill="rgba(226,193,112,0.16)" stroke="#e2c170" strokeWidth="3" />}
            {isSel && <rect x={h.x - 5} y={h.y - 5} width={h.w + 10} height={h.h + 10} rx="9" fill="rgba(246,239,220,0.14)" stroke="#f6efdc" strokeWidth="3" />}
            <rect
              x={h.x}
              y={h.y}
              width={h.w}
              height={h.h}
              fill="transparent"
              className={disabled ? "" : "cursor-pointer"}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-label={pick(h.label, lang)}
              onClick={() => !disabled && onHotspot(h.id)}
              onKeyDown={(e) => {
                if (!disabled && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onHotspot(h.id);
                }
              }}
            >
              <title>{pick(h.label, lang)}</title>
            </rect>
          </g>
        );
      })}
    </g>
  );
}

function WallScene(props: SceneProps) {
  const { scene } = props;
  const door = rectOf(scene, "door");
  const brick = rectOf(scene, "brick");
  const map = rectOf(scene, "map");
  const pillar = rectOf(scene, "pillar");
  const raft = rectOf(scene, "raft");
  const lantern = rectOf(scene, "lantern");
  const tree = rectOf(scene, "tree");
  const bird = rectOf(scene, "bird");
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="block h-auto w-full select-none">
      <defs>
        <linearGradient id="wall-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b16" />
          <stop offset="0.6" stopColor="#1a2542" />
          <stop offset="1" stopColor="#3b2a3a" />
        </linearGradient>
        <pattern id="wall-bricks" width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill="#8f4a36" />
          <path d="M0 10h40M0 20h40M20 0v10M0 10v10M40 10v10" stroke="#5e2f22" strokeWidth="1.5" />
        </pattern>
        <linearGradient id="wall-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b5279" />
          <stop offset="1" stopColor="#12233b" />
        </linearGradient>
      </defs>
      <rect width="1000" height="620" fill="url(#wall-sky)" />
      {[
        [120, 60],
        [300, 40],
        [520, 90],
        [700, 50],
        [930, 150],
        [60, 150],
        [420, 130],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.8" fill="#f6efdc" opacity="0.8" />
      ))}
      <circle cx="840" cy="90" r="62" fill="#f6efdc" opacity="0.08" />
      <circle cx="840" cy="90" r="34" fill="#f6efdc" opacity="0.92" />
      <path d="M0 300 L140 210 L260 260 L420 180 L560 250 L700 200 L860 260 L1000 220 L1000 330 L0 330 Z" fill="#141d33" />
      <rect x="0" y="470" width="1000" height="150" fill="#2a2118" />
      <rect x="120" y="200" width="760" height="270" fill="url(#wall-bricks)" />
      {Array.from({ length: 19 }).map((_, i) => (
        <rect key={i} x={120 + i * 40} y="182" width="24" height="20" fill="#8f4a36" />
      ))}
      <rect x={door.x - 12} y={door.y - 12} width={door.w + 24} height={door.h + 32} fill="#0c1222" />
      <rect x={door.x} y={door.y} width={door.w / 2 - 2} height={door.h} fill="#7a1f2b" />
      <rect x={door.x + door.w / 2 + 2} y={door.y} width={door.w / 2 - 2} height={door.h} fill="#8c2533" />
      <circle cx={door.x + door.w / 2 - 12} cy={door.y + door.h / 2} r="4" fill="#e2c170" />
      <circle cx={door.x + door.w / 2 + 12} cy={door.y + door.h / 2} r="4" fill="#e2c170" />
      <rect x="0" y="520" width="1000" height="100" fill="url(#wall-water)" />
      <path d="M0 545q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#6d9fd0" strokeWidth="2" fill="none" opacity="0.45" />
      <path d="M0 585q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#6d9fd0" strokeWidth="2" fill="none" opacity="0.3" />

      {/* loose brick */}
      <rect x={brick.x} y={brick.y} width={brick.w} height={brick.h} fill="#b45a42" stroke="#5e2f22" strokeWidth="2" />
      <path d={`M${brick.x} ${brick.y + brick.h / 2}h${brick.w}`} stroke="#5e2f22" strokeWidth="1.5" />
      {/* inscription pillar */}
      <rect x={pillar.x + 14} y={pillar.y} width={pillar.w - 28} height={pillar.h - 14} fill="#9aa0a6" />
      <rect x={pillar.x} y={pillar.y + pillar.h - 14} width={pillar.w} height="14" fill="#6f757b" />
      <path d={`M${pillar.x + 22} ${pillar.y + 22}h${pillar.w - 44}M${pillar.x + 22} ${pillar.y + 44}h${pillar.w - 44}M${pillar.x + 22} ${pillar.y + 66}h${pillar.w - 44}M${pillar.x + 22} ${pillar.y + 88}h${pillar.w - 44}M${pillar.x + 22} ${pillar.y + 110}h${pillar.w - 44}`} stroke="#3d4349" strokeWidth="3" />
      {/* old map on a crate */}
      <rect x={map.x} y={map.y + 34} width={map.w} height={map.h - 34} fill="#6b4f35" />
      <rect x={map.x + 8} y={map.y} width={map.w - 16} height={map.h - 16} fill="#ecdfc0" rx="6" />
      <rect x={map.x + 20} y={map.y + 12} width="30" height="28" fill="none" stroke="#6b4f35" strokeWidth="2" />
      <path d={`M${map.x + 70} ${map.y + 10}v34`} stroke="#3b6ea8" strokeWidth="3" />
      {/* timber raft */}
      <rect x={raft.x} y={raft.y + 24} width={raft.w} height="12" rx="6" fill="#8a6a45" />
      <rect x={raft.x + 8} y={raft.y + 12} width={raft.w - 16} height="12" rx="6" fill="#a37f2e" />
      <rect x={raft.x + 18} y={raft.y} width={raft.w - 36} height="12" rx="6" fill="#8a6a45" />
      {/* lantern */}
      <path d={`M${lantern.x + lantern.w / 2} ${lantern.y}v${lantern.h / 2}`} stroke="#3d4349" strokeWidth="3" />
      <circle cx={lantern.x + lantern.w / 2} cy={lantern.y + lantern.h - 20} r="26" fill="#e2c170" opacity="0.18" />
      <rect x={lantern.x + lantern.w / 2 - 13} y={lantern.y + lantern.h - 40} width="26" height="40" rx="5" fill="#e2c170" />
      {/* tree */}
      <rect x={tree.x + tree.w / 2 - 8} y={tree.y + tree.h - 90} width="16" height="90" fill="#4f3a27" />
      <circle cx={tree.x + tree.w / 2} cy={tree.y + 70} r="52" fill="#23493a" />
      <circle cx={tree.x + 24} cy={tree.y + 110} r="34" fill="#1d3d31" />
      <circle cx={tree.x + tree.w - 24} cy={tree.y + 110} r="34" fill="#1d3d31" />
      {/* bird */}
      <path d={`M${bird.x} ${bird.y + 24}q${bird.w / 4} -${bird.h / 2} ${bird.w / 2} 0q${bird.w / 4} -${bird.h / 2} ${bird.w / 2} 0`} fill="none" stroke="#f6efdc" strokeWidth="4" strokeLinecap="round" />

      <HotspotLayer {...props} />
    </svg>
  );
}

export function MapScene(props: SceneProps) {
  const { scene, lang } = props;
  const label = (id: string, dx = 0, dy = 0, anchor: "start" | "middle" | "end" = "middle") => {
    const h = scene.hotspots.find((s) => s.id === id);
    if (!h) return null;
    return (
      <text x={h.x + h.w / 2 + dx} y={h.y + h.h / 2 + dy} textAnchor={anchor} fontSize="15" fill="#f6efdc" stroke="#070b16" strokeWidth="3" paintOrder="stroke" className="pointer-events-none">
        {pick(h.label, lang)}
      </text>
    );
  };
  const gate = (id: string) => {
    const r = rectOf(scene, id);
    return <rect key={id} x={r.x + r.w / 2 - 12} y={r.y + r.h / 2 - 12} width="24" height="24" fill="#e2c170" stroke="#070b16" strokeWidth="2" />;
  };
  const bastion = (id: string) => {
    const r = rectOf(scene, id);
    return <rect key={id} x={r.x + r.w / 2 - 18} y={r.y + r.h / 2 - 18} width="36" height="36" fill="#9b4a36" stroke="#e2c170" strokeWidth="2" />;
  };
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="block h-auto w-full select-none">
      <rect width="1000" height="700" fill="#101829" />
      <path d="M0 0h1000v700H0z" fill="none" stroke="#c9a24b" strokeOpacity="0.3" strokeWidth="2" />
      {/* Ping River */}
      <path d="M955 0 C930 160, 985 330, 950 700 L1000 700 L1000 0 Z" fill="#2b5279" />
      <path d="M962 40 C945 180, 985 330, 960 660" stroke="#6d9fd0" strokeWidth="2" fill="none" opacity="0.5" />
      {/* outer earthen wall */}
      <path d="M640 40 C900 80, 900 600, 560 680" fill="none" stroke="#a37f2e" strokeWidth="7" strokeDasharray="16 10" />
      {/* moat + inner wall */}
      <rect x="150" y="100" width="500" height="500" fill="none" stroke="#3b6ea8" strokeWidth="14" />
      <rect x="180" y="130" width="440" height="440" fill="none" stroke="#9b4a36" strokeWidth="10" />
      {/* Tha Phae Road */}
      <path d="M620 330 H935" stroke="#d9c59a" strokeWidth="6" strokeDasharray="12 6" />
      {/* inside the city */}
      <circle cx="400" cy="330" r="9" fill="#e2c170" />
      <text x="400" y="362" textAnchor="middle" fontSize="14" fill="#d9c59a" className="pointer-events-none">
        {lang === "th" ? "อนุสาวรีย์สามกษัตริย์" : "Three Kings Monument"}
      </text>
      {[
        [250, 220],
        [300, 420],
        [480, 220],
        [520, 450],
        [240, 470],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 9} ${y + 7}l9 -11 9 11z`} fill="#c9a24b" opacity="0.7" />
      ))}
      {/* Wat Saen Fang */}
      <path d="M735 290l15 -20 15 20z" fill="#e2c170" />
      {/* Ban Chiang Rueak */}
      <path d="M660 430l12 -14 12 14zM690 430l12 -14 12 14z" fill="#d9c59a" />
      {/* pier */}
      <rect x="900" y="318" width="44" height="24" fill="#8a6a45" />
      {["jaeng-sriphum", "jaeng-katam", "jaeng-kuruang", "jaeng-hualin"].map(bastion)}
      {["gate-inner", "gate-outer", "gate-changphuak", "gate-chiangmai", "gate-suanprung", "gate-suandok"].map(gate)}
      {label("gate-inner", -16, -24, "end")}
      {label("gate-outer", 0, -24)}
      {label("ping-pier", 0, 50, "end")}
      {label("jaeng-sriphum", 26, -20, "start")}
      {label("gate-changphuak", 0, -22)}
      {label("gate-suandok", -26, 5, "end")}
      {label("gate-chiangmai", 0, 40)}
      {label("gate-suanprung", 0, 40)}
      {label("wat-saenfang", 0, -18)}
      {label("ban-chiangrueak", 0, 34)}
      {label("moat", 0, -8)}
      {label("inner-wall", 0, 28)}
      {label("outer-wall", 30, 4, "start")}
      {label("thaphae-road", 0, -10)}
      {/* compass */}
      <g transform="translate(60 60)" className="pointer-events-none">
        <circle r="26" fill="none" stroke="#c9a24b" strokeWidth="2" />
        <path d="M0 -20 L7 6 L0 0 L-7 6 Z" fill="#e2c170" />
        <text y="-30" textAnchor="middle" fontSize="14" fill="#e2c170">
          N
        </text>
      </g>
      <HotspotLayer {...props} />
    </svg>
  );
}

function CompareScene(props: SceneProps) {
  const { scene, lang } = props;
  const r = (id: string) => rectOf(scene, id);
  const title = (x: number, th: string, en: string) => (
    <text x={x} y="28" textAnchor="middle" fontSize="17" fill="#e2c170" fontWeight="600">
      {lang === "th" ? th : en}
    </text>
  );
  const bastion = r("bastion");
  const stagger = r("stagger");
  const alignment = r("alignment");
  const bricks = r("bricks");
  const doors = r("doors");
  const moat = r("moat");
  return (
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="block h-auto w-full select-none">
      <rect width="1000" height="520" fill="#101829" />
      {title(250, "(ก) ผังตามแผนที่ พ.ศ. 2436", "(A) Plan on the 1893 map")}
      {title(750, "(ข) บูรณะใหม่ พ.ศ. 2528–2529", "(B) Rebuilt 1985–86")}
      <path d="M500 20v480" stroke="#c9a24b" strokeOpacity="0.4" strokeDasharray="6 6" />

      {/* Left: old plan (top-down) */}
      <rect x={bricks.x} y={bricks.y} width={bricks.w} height={bricks.h} fill="#7d4030" />
      <path d={`M${bricks.x} ${bricks.y + 22}h${bricks.w}M${bricks.x} ${bricks.y + 45}h${bricks.w}M${bricks.x} ${bricks.y + 67}h${bricks.w}`} stroke="#4f261b" strokeWidth="2" />
      <text x={bricks.x + bricks.w / 2} y={bricks.y - 8} textAnchor="middle" fontSize="13" fill="#d9c59a">
        {lang === "th" ? "อิฐกำแพง" : "brickwork"}
      </text>
      {/* inner wall with offset opening */}
      <rect x="170" y="190" width="290" height="70" fill="#9b4a36" />
      <rect x={stagger.x + 30} y="186" width="60" height="78" fill="#101829" />
      {/* outer wall */}
      <rect x="60" y="330" width="400" height="70" fill="#9b4a36" />
      <rect x="240" y="326" width="60" height="78" fill="#101829" />
      {/* bastion */}
      <rect x={bastion.x} y={bastion.y} width={bastion.w} height={bastion.h} fill="#8f4a36" stroke="#e2c170" strokeWidth="2" />
      {/* doors */}
      <rect x={doors.x} y={doors.y} width={doors.w / 2 - 2} height={doors.h} fill="#7a1f2b" />
      <rect x={doors.x + doors.w / 2 + 2} y={doors.y} width={doors.w / 2 - 2} height={doors.h} fill="#8c2533" />
      {/* original base alignment */}
      <path d={`M${alignment.x - 20} ${alignment.y + 26}h${alignment.w + 60}`} stroke="#e2c170" strokeWidth="3" strokeDasharray="10 6" />
      <text x={alignment.x + alignment.w / 2} y={alignment.y + 16} textAnchor="middle" fontSize="13" fill="#e2c170">
        {lang === "th" ? "แนวฐานกำแพงเดิม" : "original wall base"}
      </text>
      <rect x={moat.x} y={moat.y} width={moat.w} height={moat.h} fill="#2b5279" />

      {/* Right: rebuilt structure */}
      <rect x="560" y="250" width="380" height="70" fill="#b45a42" />
      <rect x="720" y="246" width="70" height="78" fill="#101829" />
      <rect x="560" y="340" width="380" height="70" fill="#b45a42" />
      <rect x="720" y="336" width="70" height="78" fill="#101829" />
      <rect x="722" y="352" width="32" height="60" fill="#7a1f2b" />
      <rect x="756" y="352" width="32" height="60" fill="#8c2533" />
      <path d="M560 428h380" stroke="#e2c170" strokeWidth="3" strokeDasharray="10 6" />
      <text x="750" y="446" textAnchor="middle" fontSize="13" fill="#e2c170">
        {lang === "th" ? "แนวฐานกำแพงเดิม" : "original wall base"}
      </text>
      <rect x="540" y="462" width="420" height="16" fill="#2b5279" />
      <text x="750" y="236" textAnchor="middle" fontSize="13" fill="#d9c59a">
        {lang === "th" ? "กำแพงอิฐใหม่" : "new brick wall"}
      </text>

      <HotspotLayer {...props} />
    </svg>
  );
}
