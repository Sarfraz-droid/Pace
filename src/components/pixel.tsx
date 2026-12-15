import { memo, type ReactElement } from "react";

type Palette = Record<string, string>;

type PixelArtProps = {
  map: string[];
  palette: Palette;
  /** characters whose cells are grouped into one animated <g> with this class */
  groups?: Record<string, string>;
  className?: string;
  label?: string;
};

/** Renders an ASCII pixel map as crisp SVG rects, merging horizontal runs. */
export const PixelArt = memo(function PixelArt({ map, palette, groups = {}, className, label }: PixelArtProps) {
  const h = map.length;
  const w = map[0].length;
  const plain: ReactElement[] = [];
  const grouped: Record<string, ReactElement[]> = {};

  map.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const ch = row[x];
      if (ch === "." || !palette[ch]) {
        x++;
        continue;
      }
      let run = 1;
      while (x + run < w && row[x + run] === ch) run++;
      const rect = <rect key={`${x}-${y}`} x={x} y={y} width={run} height={1} className={palette[ch]} />;
      if (groups[ch]) (grouped[ch] ||= []).push(rect);
      else plain.push(rect);
      x += run;
    }
  });

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {plain}
      {Object.entries(grouped).map(([ch, rects]) => (
        <g key={ch} className={groups[ch]}>
          {rects}
        </g>
      ))}
    </svg>
  );
});

/* ---------- Mascot ---------- */

export type Mood = "idle" | "listen" | "right" | "left";

const EYE_ROWS: Record<Mood, string[]> = {
  idle: ["oMMvveevveevvMMo", "oMMvveevveevvMMo"],
  right: ["oMMvvveevveevMMo", "oMMvvveevveevMMo"],
  left: ["oMMveevveevvvMMo", "oMMveevveevvvMMo"],
  listen: ["oMMvveevveevvMMo", "oMMvveevveevvMMo", "oMMvveevveevvMMo"],
};

function mascotMap(mood: Mood, flag: boolean): string[] {
  const eyes = EYE_ROWS[mood];
  const pad = "oMMvvvvvvvvvvMMo";
  // visor spans four rows; eyes sit inside it
  const visor = mood === "listen" ? [eyes[0], eyes[1], eyes[2], pad] : [pad, eyes[0], eyes[1], pad];
  const top = flag
    ? [
        ".......oooo.....",
        ".......occo.....",
        ".......occo.....",
        ".......oooo.....",
        ".......oo.......",
        ".......oo.......",
      ]
    : Array(6).fill("................");
  return [
    ...top,
    "....oooooooo....",
    "..ooMMMMMMMMoo..",
    ".oMhhMMMMMMMMMo.",
    ".oMhMMMMMMMMMMo.",
    ...visor,
    ".oMMMMMMMMMMMMo.",
    ".oMMMMMMMMMMMMo.",
    "..ooMMMMMMMMoo..",
    "....oooooooo....",
    "....oo....oo....",
  ];
}

const MASCOT_PALETTE: Palette = {
  o: "fill-void",
  M: "fill-mint",
  h: "fill-mint-pale",
  v: "fill-ink",
  e: "fill-mint-pale",
  c: "fill-coral",
};

export function Mascot({
  mood = "idle",
  flag = true,
  className,
  label,
}: {
  mood?: Mood;
  flag?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <PixelArt
      map={mascotMap(mood, flag)}
      palette={MASCOT_PALETTE}
      groups={{ e: "mascot-eye" }}
      className={className}
      label={label}
    />
  );
}

/* ---------- Glyphs ---------- */

const MONO: Palette = { "#": "fill-current" };
const SCREEN: Palette = { "#": "fill-current", s: "fill-mint-pale", c: "fill-coral" };

export const GLYPHS = {
  capture: [".......", "...#...", "...#...", ".#.#.#.", "..###..", "...#...", "#######"],
  track: [".#...#.", "#######", "#.....#", "#.#.#.#", "#.....#", "#.#.#.#", "#######"],
  prepare: ["..###..", "..###..", "..###..", "#.###.#", ".#####.", "...#...", "..###.."],
  learn: ["......#", "....#.#", "..#.#.#", "#.#.#.#", "#.#.#.#", "#.#.#.#", "#######"],
  send: ["#......", "###....", "#####..", "#######", "#####..", "###....", "#......"],
  phone: ["#######", "#sssss#", "#sssss#", "#sssss#", "#sssss#", "#sssss#", "#sssss#", "#sssss#", "#sssss#", "###c###"],
  tablet: [
    "##########.....",
    "#ssssssss#.....",
    "#ssssssss#.####",
    "#ssssssss#.#ss#",
    "#ssssssss#.#ss#",
    "#ssssssss#.#ss#",
    "##########.#ss#",
    "...........####",
  ],
  web: ["..#####..", ".#..#..#.", "#...#...#", "#########", "#...#...#", "#...#...#", ".#..#..#.", "..#####.."],
  desktop: [
    "#############",
    "#sssssssssss#",
    "#sssssssssss#",
    "#sssssssssss#",
    "#sssssssssss#",
    "#############",
    ".....###.....",
    "...#######...",
  ],
  mail: ["###########", "##.......##", "#.#.....#.#", "#..#...#..#", "#...#.#...#", "#....#....#", "#.........#", "###########"],
  check: ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."],
  sparkle: ["..###..", "..#.#..", "###.###", "#.....#", "###.###", "..#.#..", "..###.."],
} satisfies Record<string, string[]>;

export type GlyphName = keyof typeof GLYPHS;

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  const map = GLYPHS[name];
  const palette = name === "phone" || name === "tablet" || name === "desktop" ? SCREEN : MONO;
  return <PixelArt map={map} palette={palette} className={className} />;
}
