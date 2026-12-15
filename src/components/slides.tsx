import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Glyph, Mascot, PixelArt, type GlyphName } from "./pixel";
import { Button, Pinned, Reveal, Slide, goTo, goToStep, playDemo, stopDemo, useDemoPlayer, useStep } from "./deck";

const H2 = "max-w-[22ch] text-[clamp(2rem,4.2vw,3.5rem)] !leading-[1.1]";

/* ============ 1. Hero ============ */

function Typed({ text }: { text: string }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 + i * 0.07, duration: 0.01 }}
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yBack = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const yMid = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const yFront = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const px = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 80, damping: 18 });
  const xBack = useTransform(sx, (v) => v * -20);
  const xMid = useTransform(sx, (v) => v * 14);
  const xFront = useTransform(sx, (v) => v * 44);

  return (
    <section
      id="hero"
      ref={ref}
      aria-label="Meet Pace"
      onPointerMove={(e) => px.set(e.clientX / window.innerWidth - 0.5)}
      className="relative flex min-h-[100svh] flex-col bg-ink pt-[var(--nav-h)] grid-floor"
    >
      <div className="mx-auto flex w-full max-w-[var(--container)] flex-1 px-3 py-3 sm:px-6 lg:px-14 lg:py-6">
        <div className="relative grid flex-1 items-center gap-6 px-4 pb-6 pt-4 sm:px-8 lg:grid-cols-12 lg:px-10">
          <span className="bracket tl" />
          <span className="bracket tr" />
          <span className="bracket bl" />
          <span className="bracket br" />

          <div className="relative z-10 lg:col-span-7">
            <h1 className="text-[clamp(4rem,12.5vw,9.5rem)] leading-[0.9]">
              <span className="sr-only">Meet Pace.</span>
              <span aria-hidden="true">
                <Typed text="Meet" />
                <br />
                <Typed text="Pace." />
                <span className="caret ml-2 text-mint" />
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 0.5 }}
              className="mt-6 max-w-[34ch] text-lg text-soft sm:text-xl"
            >
              Pace tracks every role and turns each interview into your next plan.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.3, duration: 0.5 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Button href="#demo" onClick={() => playDemo()}>
                Watch the 3-minute demo
              </Button>
              <Button href="#loop" variant="ghost">
                See how it works
              </Button>
            </motion.div>
          </div>

          {/* layered stage: back grid, mid mascot, front chips */}
          <div className="relative mx-auto aspect-square w-full max-w-[min(560px,80vw)] lg:col-span-5 lg:max-w-none">
            <motion.div style={{ x: xBack, y: yBack }} className="absolute inset-[4%]" aria-hidden="true">
              <div className="absolute inset-0 border-2 border-dashed border-line" />
              <div className="absolute inset-[14%] border-2 border-line" />
              <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-line" />
            </motion.div>

            <motion.div style={{ x: xMid, y: yMid }} className="absolute inset-[14%]">
              <div className="drift size-full">
                <Mascot className="size-full" label="Pace, the pixel mascot" />
              </div>
            </motion.div>

            <motion.div style={{ x: xFront, y: yFront }} className="absolute inset-0" aria-hidden="true">
              <div className="drift absolute bottom-[2%] left-[-4%] w-[42%] border-2 border-coral bg-panel p-2 text-xs sm:text-sm" style={{ ["--r" as string]: "-3deg" }}>
                <b className="block text-coral">Backend Eng.</b>
                Round 2, Thu
              </div>
              <div className="drift absolute right-[-2%] top-[22%] w-[44%] border-2 border-mint bg-panel p-2 text-xs sm:text-sm" style={{ ["--r" as string]: "3deg" }}>
                <b className="block text-mint">Fit 72%</b>
                3 gaps, all cited
              </div>
              <div className="drift absolute bottom-[4%] right-[8%] w-[40%] border-2 border-line bg-panel p-2 text-xs sm:text-sm">
                <b className="block">Debrief</b>
                0:20, review
              </div>
              <PixelArt
                map={["..###..", "..#.#..", "###.###", "#.....#", "###.###", "..#.#..", "..###.."]}
                palette={{ "#": "fill-mint" }}
                className="drift absolute left-[8%] top-[6%] h-[7%] w-auto"
              />
              <span className="drift absolute right-[18%] top-[6%] size-[3.5%] bg-coral" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ 2. Problem ============ */

const SOURCES = ["Job boards", "Recruiter emails", "LinkedIn DMs", "Calendar invites", "Notes app", "Spreadsheet"];
const PAINS = [
  ["Missed follow-ups", "A recruiter goes quiet. A take-home is due tomorrow. Nobody tells you."],
  ["Prep from zero", "Each interview starts blank, even after the same questions two weeks ago."],
  ["Lessons forgotten", "What went wrong feels vivid for an hour, then it is gone."],
  ["Generic advice", "Tips rarely connect to the actual job description or your projects."],
];

export function Problem() {
  return (
    <Slide id="problem" tag="The problem">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Reveal>
            <h2 className={H2}>Job searches fall apart across too many places</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[40ch] text-soft">Roles arrive by board, email and referral. Notes live elsewhere. Every prep starts blank.</p>
          </Reveal>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Where a search lives today">
            {SOURCES.map((s, i) => (
              <motion.li
                key={s}
                initial={{ opacity: 0, x: i % 2 ? 40 : -40, rotate: i % 2 ? 4 : -4 }}
                whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.07, type: "spring", stiffness: 160, damping: 16 }}
                className="border-2 border-dashed border-line px-3 py-1.5 text-sm text-soft"
              >
                {s}
              </motion.li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {PAINS.map(([t, d], i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="pixel-cell p-5 hover:border-coral"
            >
              <h3 className="mb-3 text-2xl text-coral">{t}</h3>
              <p className="text-soft">{d}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </Slide>
  );
}

/* ============ 3. Loop (pinned, scrubbed) ============ */

const STEPS: { glyph: GlyphName; title: string; text: string }[] = [
  { glyph: "capture", title: "Capture", text: "Share job posts and invites. Record a voice debrief." },
  { glyph: "track", title: "Track", text: "See application stages, deadlines and follow-ups." },
  { glyph: "send", title: "Draft and send", text: "Tailor each application. Pace sends only after you approve." },
  { glyph: "prepare", title: "Prepare", text: "Check role fit, run voice mocks and drill weak spots." },
  { glyph: "learn", title: "Learn", text: "Spot patterns in real interview notes, not guesses." },
];

const PROMISES: [GlyphName, string, string][] = [
  ["check", "Private memory", "Your résumé, job posts and reviewed notes."],
  ["prepare", "On-device transcription", "When your device supports it."],
  ["learn", "Every debrief counts", "Each one improves your next prep plan."],
];

export function Loop() {
  return (
    <Pinned id="loop" tag="How it works" length={4.2}>
      {(p, el) => <LoopStage p={p} el={el} />}
    </Pinned>
  );
}

function LoopStage({ p, el }: { p: MotionValue<number>; el: RefObject<HTMLElement | null> }) {
  const step = useStep(p, STEPS.length);
  return (
    <div>
      <h2 className={H2}>One loop for every role</h2>
      <p className="mt-4 max-w-[52ch] text-soft">Every suggestion cites its source: the job description, your project or your notes.</p>

      <div className="relative mt-8 h-1 bg-line lg:mt-12" aria-hidden="true">
        <motion.div style={{ scaleX: p }} className="h-full origin-left bg-mint" />
      </div>

      <ol className="mt-4 grid gap-3 lg:mt-5 lg:grid-cols-5">
        {STEPS.map((s, i) => {
          const on = i === step;
          return (
            <li key={s.title} className={on ? "" : "max-lg:hidden"}>
              <button
                type="button"
                onClick={() => goToStep(el.current, i, STEPS.length)}
                aria-current={on ? "step" : undefined}
                className={`pixel-cell block h-full w-full p-5 text-left ${
                  on ? "-translate-y-1 !border-mint" : "opacity-55 hover:opacity-100"
                } `}
              >
                <Glyph name={s.glyph} className={`mb-4 size-10 ${on ? "text-mint" : "text-soft"}`} />
                <h3 className="mb-2 text-2xl">{s.title}</h3>
                                <p className="text-sm text-soft">{s.text}</p>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex gap-2 lg:hidden" aria-hidden="true">
        {STEPS.map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 ${i <= step ? "bg-mint" : "bg-line"}`} />
        ))}
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-3">
        {PROMISES.map(([g, t, d]) => (
          <li key={t} className="flex items-start gap-3 border-2 border-mint/40 bg-ink/60 px-3 py-2">
            <Glyph name={g} className="mt-1 size-5 shrink-0 text-mint" />
            <p className="text-sm">
              <b className="block text-base text-mint">{t}</b>
              <span className="text-soft">{d}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============ 4. Voice ============ */

function Typewriter({ text, start }: { text: string; start: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      return;
    }
    const c = animate(0, text.length, { duration: text.length * 0.025, ease: "linear", onUpdate: (v) => setN(Math.floor(v)) });
    return () => c.stop();
  }, [start, text]);
  return (
    <>
      {text.slice(0, n)}
      <span className="sr-only">{text.slice(n)}</span>
    </>
  );
}

const RING = ["Interview", "Voice debrief", "Transcript", "You review", "Pattern found", "Drill in next plan"];

export function Voice() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" });
  const [i, setI] = useState(0);
  const turn = useMotionValue(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => v + 1), 1400);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const c = animate(turn, i * 60, { type: "spring", stiffness: 120, damping: 16 });
    return () => c.stop();
  }, [i, turn]);

  return (
    <Slide id="voice" tag="Voice prep">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <Reveal>
            <h2 className={H2}>Your voice turns prep into a loop that improves</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-[46ch] text-soft">
              Record a debrief right after an interview. On-device speech recognition makes notes where supported. You review before anything is saved.
            </p>
          </Reveal>
          <div ref={ref} className="pixel-cell mt-8 p-5" aria-label="Sample interaction">
            <p className="font-bold text-coral">You</p>
            <p className="mb-4 min-h-[1.6em]">
              <Typewriter text="I fumbled the caching tradeoff again." start={seen} />
            </p>
            <p className="font-bold text-mint">Pace</p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: seen ? 1 : 0 }} transition={{ delay: 1.2 }} className="text-soft">
              Second debrief this month with the same gap. Your next plan opens with a 10-minute caching drill, linked to both notes.
              <span className="caret ml-1 text-mint" />
            </motion.p>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[min(520px,88vw)]" role="img" aria-label={`Voice prep loop: ${RING.join(", ")}`}>
          <div className="absolute inset-[14%] border-2 border-dashed border-line" />
          <motion.div style={{ rotate: turn }} className="absolute inset-[14%]" aria-hidden="true">
            <span className="absolute left-1/2 top-0 size-4 -translate-x-1/2 -translate-y-1/2 bg-coral" />
          </motion.div>
          <div className="absolute left-1/2 top-1/2 w-[30%] -translate-x-1/2 -translate-y-1/2">
            <Mascot mood="listen" flag={false} className="w-full" />
          </div>
          {RING.map((label, k) => {
            const a = (k * 60 - 90) * (Math.PI / 180);
            const on = k === i % 6;
            return (
              <div
                key={label}
                aria-hidden="true"
                style={{ left: `${50 + 36 * Math.cos(a)}%`, top: `${50 + 36 * Math.sin(a)}%` }}
                className={`absolute w-[27%] -translate-x-1/2 -translate-y-1/2 border-2 px-1.5 py-1.5 text-center text-[11px] leading-tight transition-colors duration-100 sm:text-sm ${
                  on ? "border-coral bg-coral text-ink" : "border-line bg-panel text-text"
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </Slide>
  );
}

/* ============ 5. Platforms ============ */

const DEVICES: { glyph: GlyphName; title: string; how: string }[] = [
  { glyph: "phone", title: "Android", how: "Share sheet, home screen widget" },
  { glyph: "tablet", title: "iPhone and iPad", how: "Share extension, Shortcuts" },
  { glyph: "web", title: "Web app", how: "Paste a link, browser extension" },
  { glyph: "desktop", title: "Desktop", how: "macOS, Windows, Linux, global hotkey" },
  { glyph: "mail", title: "Email", how: "Forward to your Pace address" },
];

export function Platforms() {
  return (
    <Slide id="platforms" tag="Every platform" tone="coral">
      <Reveal>
        <h2 className={`${H2} max-w-[24ch]`}>Built for every platform, with one memory behind them</h2>
      </Reveal>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {DEVICES.map((d, i) => (
          <motion.li
            key={d.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            whileHover={{ y: -6 }}
            className={`border-2 border-ink bg-ink p-4 text-text ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`}
          >
            <Glyph name={d.glyph} className="mb-4 h-14 w-auto text-mint" />
            <h3 className="mb-2 text-2xl">{d.title}</h3>
            <p className="text-sm text-soft">{d.how}</p>
          </motion.li>
        ))}
      </ul>
      <p className="mt-6 max-w-[64ch] font-bold">
        One sync layer keeps tracker, résumé and reviewed notes identical everywhere. Speech runs on-device where it can.
      </p>
    </Slide>
  );
}

/* ============ 6. Scope ============ */

const IN_SCOPE = [
  "Share a job post from the phone, see it in the web tracker",
  "Parse the posting, match it against an uploaded résumé",
  "Prep plan with a source for every point",
  "Five-minute voice mock interview",
  "Voice debrief, reviewed before saving",
  "Drill suggested when two debriefs share a gap",
];

export function Scope() {
  return (
    <Slide id="scope" tag="Hackathon scope">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <h2 className={H2}>What we build this weekend</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 text-soft">A phone app and a web app, one backend.</p>
          </Reveal>
          <h3 className="mb-3 mt-10 text-2xl text-soft">Later</h3>
          <ul className="grid gap-2 text-soft">
            {["Drafting and sending applications", "Desktop clients, browser extension"].map((t) => (
              <li key={t} className="border-2 border-dashed border-line px-3 py-2">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <ul className="grid gap-2 lg:col-span-7">
          {IN_SCOPE.map((t, i) => (
            <motion.li
              key={t}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              className="pixel-cell flex items-center gap-4 px-4 py-3"
            >
              <Glyph name="check" className="size-6 shrink-0 text-mint" />
              {t}
            </motion.li>
          ))}
        </ul>
      </div>
    </Slide>
  );
}

/* ============ 7. Demo (pinned timecode scrub) ============ */

const DEMO = [
  { t: 0, title: "Share from the phone", text: "A backend engineer posting goes to Pace. The laptop tracker updates live." },
  { t: 30, title: "Fit check with sources", text: "Each gap links to the job description line it came from." },
  { t: 70, title: "Voice mock", text: "A one-minute slice of the five-minute mock interview." },
  { t: 110, title: "Debrief", text: "“I fumbled the caching tradeoff again.” Review the notes, then save." },
  { t: 150, title: "The plan learns", text: "The next prep plan opens with a caching drill, citing both debriefs." },
];
const TOTAL = 180;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Demo() {
  return (
    <Pinned id="demo" tag="The three-minute demo" length={4}>
      {(p, el) => <DemoStage p={p} el={el} />}
    </Pinned>
  );
}

const SCENE_TEXT = "text-[clamp(11px,2cqw,18px)]";
const SCENE_H = "font-display text-[clamp(13px,2.8cqw,26px)] font-bold";

/** 0..1 progress of one demo chapter, driven by the shared scroll/playback progress. */
function useChapter(p: MotionValue<number>, k: number) {
  const a = DEMO[k].t / TOTAL;
  const b = (DEMO[k + 1]?.t ?? TOTAL) / TOTAL;
  return useTransform(p, [a, b], [0, 1], { clamp: true });
}

type RampProps = {
  l: MotionValue<number>;
  a: number;
  b: number;
  mode?: "fade" | "pop" | "grow";
  className?: string;
  children?: ReactNode;
};

/** Reveals its children between chapter progress a and b. */
function Ramp({ l, a, b, mode = "fade", className = "", children }: RampProps) {
  const t = useTransform(l, [a, b], [0, 1], { clamp: true });
  const y = useTransform(t, [0, 1], [10, 0]);
  const s = useTransform(t, [0, 1], [0.6, 1]);
  const style =
    mode === "grow" ? { scaleX: t, originX: 0 } : mode === "pop" ? { opacity: t, scale: s } : { opacity: t, y };
  return (
    <motion.div style={style} className={className}>
      {children}
    </motion.div>
  );
}

function Count({ l, a, b, to, fmtFn = (n: number) => String(n) }: { l: MotionValue<number>; a: number; b: number; to: number; fmtFn?: (n: number) => string }) {
  const v = useTransform(l, [a, b], [0, to], { clamp: true });
  const out = useTransform(v, (x) => fmtFn(Math.round(x)));
  return <motion.span>{out}</motion.span>;
}

/* 0:00 Share from the phone: a post travels from the phone into the web tracker */
function SceneShare({ p }: { p: MotionValue<number> }) {
  const l = useChapter(p, 0);
  return (
    <div className={`flex size-full items-center gap-[3%] px-[5%] pb-[15%] ${SCENE_TEXT}`}>
      <div className="relative w-[16%] shrink-0 text-mint">
        <Glyph name="phone" className="h-auto w-full" />
        <Ramp l={l} a={0.03} b={0.1} mode="pop" className="absolute inset-x-[-14%] bottom-[14%] bg-coral px-1 py-0.5 text-center font-bold text-ink">
          Pace
        </Ramp>
        <p className="mt-1 text-center font-bold text-text">Share</p>
      </div>

      <div className="relative h-[clamp(4px,0.8cqw,8px)] flex-1 bg-line" aria-hidden="true">
        <Ramp l={l} a={0.12} b={0.5} mode="grow" className="absolute inset-0 bg-coral" />
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="absolute left-0 top-1/2 size-[clamp(8px,1.6cqw,14px)] -translate-y-1/2 bg-mint"
            animate={{ x: ["0cqw", "18cqw"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3, ease: "linear" }}
          />
        ))}
      </div>

      <div className="w-[48%] shrink-0 border-2 border-line bg-panel p-[2.5%]">
        <p className="mb-[3%] font-bold">Applications</p>
        <div className="grid grid-cols-3 gap-[2%]">
          {["Saved", "Applied", "Interview"].map((c, i) => (
            <div key={c} className="min-h-[11cqw] border border-dashed border-line p-[4%] text-soft">
              <span className="text-[0.8em]">{c}</span>
              {i === 0 && (
                <Ramp l={l} a={0.55} b={0.68} mode="pop" className="mt-1 border-2 border-coral bg-ink px-1 text-[0.85em] font-bold text-text">
                  Backend Eng.
                </Ramp>
              )}
            </div>
          ))}
        </div>
        <Ramp l={l} a={0.75} b={0.85} className="mt-[3%] font-bold text-mint">
          Updated live
        </Ramp>
      </div>
    </div>
  );
}

/* 0:30 Fit check: gauge counts up, gaps link to job description lines */
const JD_ROWS = [88, 70, 96, 60, 84, 74, 90, 52];
const GAP_AT: [number, number][] = [
  [1, 0.4],
  [4, 0.55],
  [6, 0.7],
];

function SceneFit({ p }: { p: MotionValue<number> }) {
  const l = useChapter(p, 1);
  const g = useTransform(l, [0.05, 0.6], [0, 0.72], { clamp: true });
  return (
    <div className={`grid size-full grid-cols-[28%_1fr_30%] items-center gap-[4%] px-[6%] pb-[15%] ${SCENE_TEXT}`}>
      <div className="relative aspect-square">
        <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
          <motion.circle cx="50" cy="50" r="48" fill="none" strokeWidth="1.5" strokeDasharray="2 5" className="stroke-coral" style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }} animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} />
          <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-line" />
          <motion.circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-mint" style={{ pathLength: g }} transform="rotate(-90 50 50)" />
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-[clamp(16px,4.4cqw,38px)] font-bold leading-none">
            <Count l={l} a={0.05} b={0.6} to={72} fmtFn={(n) => `${n}%`} />
          </span>
          <span className="text-[0.8em] text-soft">fit</span>
        </div>
      </div>

      <div className="grid gap-[4%]">
        {GAP_AT.map(([, at], i) => (
          <Ramp key={at} l={l} a={at} b={at + 0.1} className="border-2 border-line bg-panel px-2 py-1">
            <b className="text-coral">Gap {i + 1}</b> <span className="text-soft">sourced</span>
          </Ramp>
        ))}
      </div>

      <div className="relative grid gap-[7%]" aria-hidden="true">
        <motion.span className="absolute inset-x-0 top-0 h-[12%] bg-mint/25" animate={{ y: ["0%", "750%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }} />
        <p className="text-[0.8em] text-soft">Job description</p>
        {JD_ROWS.map((w, i) => {
          const hit = GAP_AT.find(([row]) => row === i);
          return (
            <div key={i} style={{ width: `${w}%` }} className="relative h-[clamp(4px,1cqw,9px)] bg-line">
              {hit && <Ramp l={l} a={hit[1] - 0.05} b={hit[1] + 0.05} mode="grow" className="absolute inset-0 bg-coral" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 1:10 Voice mock: live waveform, a question, a one-minute clock */
const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;

function SceneMock({ p }: { p: MotionValue<number> }) {
  const l = useChapter(p, 2);
  return (
    <div className={`flex size-full items-center gap-[5%] px-[6%] pb-[15%] ${SCENE_TEXT}`}>
      <div className="relative w-[18%] shrink-0">
        <motion.span aria-hidden="true" className="absolute inset-[-10%] border-2 border-dashed border-mint" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} />
        <Mascot mood="listen" flag={false} className="relative w-full" />
      </div>
      <div className="grid min-w-0 flex-1 gap-[6%]">
        <Ramp l={l} a={0.02} b={0.12} className="border-2 border-line bg-panel px-3 py-2">
          <span className="text-soft">Mock question</span>
          <p className="font-bold">Walk me through a caching tradeoff.</p>
        </Ramp>
        <div className="flex h-[16cqw] items-center gap-[1cqw]" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <motion.span
              key={i}
              animate={{ scaleY: [0.2, 1, 0.35, 0.8, 0.2] }}
              transition={{ duration: 1 + (i % 5) * 0.14, repeat: Infinity, delay: i * 0.05, ease: "linear" }}
              className={`block h-full w-[1.4cqw] origin-center ${i % 6 === 0 ? "bg-coral" : "bg-mint"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-[clamp(4px,0.9cqw,8px)] flex-1 bg-line">
            <motion.div style={{ scaleX: l, originX: 0 }} className="h-full bg-coral" />
          </div>
          <span className="tabular-nums text-soft">
            <Count l={l} a={0} b={1} to={60} fmtFn={clock} /> of 5:00
          </span>
        </div>
      </div>
    </div>
  );
}

/* 1:50 Debrief: speech becomes notes, a weak spot is flagged, you save */
const SAID = "I fumbled the caching tradeoff again.";

function SceneDebrief({ p }: { p: MotionValue<number> }) {
  const l = useChapter(p, 3);
  const n = useTransform(l, [0.05, 0.55], [0, SAID.length], { clamp: true });
  const typed = useTransform(n, (v) => SAID.slice(0, Math.round(v)));
  return (
    <div className={`flex size-full items-center gap-[5%] px-[6%] pb-[15%] ${SCENE_TEXT}`}>
      <div className="relative w-[15%] shrink-0 text-coral">
        {[0, 1].map((i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            animate={{ scale: [0.8, 1.7], opacity: [0.7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
            className="absolute inset-[10%] border-2 border-coral"
          />
        ))}
        <Glyph name="prepare" className="relative h-auto w-full" />
      </div>
      <div className="grid min-w-0 flex-1 gap-[5%]">
        <p className={`${SCENE_H} min-h-[1.3em]`}>
          <motion.span>{typed}</motion.span>
          <span className="caret ml-1 text-mint" />
        </p>
        <div className="flex h-[5cqw] items-end gap-[0.8cqw]" aria-hidden="true">
          {Array.from({ length: 26 }).map((_, i) => (
            <motion.span key={i} animate={{ scaleY: [0.2, 1, 0.3, 0.7, 0.2] }} transition={{ duration: 0.9 + (i % 4) * 0.2, repeat: Infinity, delay: i * 0.04, ease: "linear" }} className="block h-full w-[0.9cqw] origin-bottom bg-coral" />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Ramp l={l} a={0.6} b={0.7} mode="pop" className="border-2 border-coral bg-coral px-3 py-1 font-bold text-ink">
            Weak spot: caching
          </Ramp>
          <Ramp l={l} a={0.8} b={0.9} mode="pop" className="flex items-center gap-2 border-2 border-mint px-3 py-1 font-bold text-mint">
            <Glyph name="check" className="size-4" />
            Saved after review
          </Ramp>
        </div>
      </div>
    </div>
  );
}

/* 2:30 The plan learns: two debriefs point at one gap, the drill moves to the top */
function ScenePlan({ p }: { p: MotionValue<number> }) {
  const l = useChapter(p, 4);
  const rows = ["Fit gaps from the job description", "Walk through your projects"];
  return (
    <div className={`grid size-full grid-cols-[34%_1fr] items-center gap-[5%] px-[6%] pb-[15%] ${SCENE_TEXT}`}>
      <div className="grid gap-[8%]">
        {["Debrief 1", "Debrief 2"].map((d, i) => (
          <Ramp key={d} l={l} a={0.05 + i * 0.15} b={0.15 + i * 0.15} className="border-2 border-line bg-panel px-2 py-1">
            <b>{d}</b> <span className="text-soft">caching</span>
          </Ramp>
        ))}
        <Ramp l={l} a={0.4} b={0.5} mode="grow" className="h-[clamp(4px,0.8cqw,8px)] bg-coral" />
        <motion.span aria-hidden="true" className="block size-[clamp(8px,1.6cqw,14px)] bg-mint" animate={{ x: ["0cqw", "24cqw"], opacity: [0, 1, 0] }} transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }} />
      </div>
      <div className="grid gap-[4%]">
        <p className={SCENE_H}>Next prep plan</p>
        <Ramp l={l} a={0.5} b={0.62} mode="pop" className="flex flex-wrap items-center justify-between gap-2 border-2 border-coral bg-panel px-3 py-1.5">
          <b>Caching tradeoff drill, 10 minutes</b>
          <Ramp l={l} a={0.7} b={0.8} mode="pop" className="bg-coral px-2 font-bold text-ink">
            Cites both debriefs
          </Ramp>
        </Ramp>
        {rows.map((r, i) => (
          <Ramp key={r} l={l} a={0.1 + i * 0.1} b={0.22 + i * 0.1} className="border-2 border-line px-3 py-1.5 text-soft">
            {r}
          </Ramp>
        ))}
      </div>
    </div>
  );
}

function Ambient() {
  const dots: [number, number, number][] = [[8, 20, 0], [88, 14, 1], [14, 72, 2], [82, 62, 3], [50, 8, 4], [64, 84, 5]];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div className="absolute inset-0 border-b-2 border-mint/25" animate={{ y: ["-100%", "0%"] }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />
      {dots.map(([x, y, i]) => (
        <motion.span
          key={i}
          style={{ left: x + "%", top: y + "%" }}
          className="absolute size-[clamp(4px,0.9cqw,8px)] bg-line"
          animate={{ opacity: [0.2, 0.9, 0.2], y: [0, -8, 0] }}
          transition={{ duration: 1.6 + i * 0.35, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}

function Scene({ idx, p }: { idx: number; p: MotionValue<number> }) {
  return [SceneShare, SceneFit, SceneMock, SceneDebrief, ScenePlan].map((S, i) => (i === idx ? <S key={i} p={p} /> : null));
}

function DemoStage({ p, el }: { p: MotionValue<number>; el: RefObject<HTMLElement | null> }) {
  const [sec, setSec] = useState(0);
  useMotionValueEvent(p, "change", (v) => {
    const s = Math.floor(Math.min(1, Math.max(0, v)) * TOTAL);
    setSec((x) => (x === s ? x : s));
  });
  let idx = 0;
  DEMO.forEach((d, k) => {
    if (sec >= d.t) idx = k;
  });
  const cur = DEMO[idx];
  const player = useDemoPlayer();

  const jump = (t: number) => {
    const node = el.current;
    if (!node) return;
    stopDemo();
    const top = node.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (t / TOTAL) * (node.offsetHeight - window.innerHeight) + 2, behavior: "instant" });
  };

  const W = "mx-auto w-full max-w-[calc(50svh*16/9)]";

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <h2 className="sr-only">One role, end to end, across two devices</h2>

      <div className={`${W} relative aspect-video overflow-hidden border-2 border-line bg-void [container-type:inline-size]`}>
        <Ambient />
        <AnimatePresence mode="wait">
          <motion.div key={idx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="absolute inset-0">
            <Scene idx={idx} p={p} />
          </motion.div>
        </AnimatePresence>
        <span className="absolute right-2 top-2 bg-void/80 px-2 text-sm font-bold tabular-nums text-mint">{fmt(sec)}</span>
        <div className="absolute inset-x-0 bottom-0 bg-void/85 px-3 py-1.5 text-center text-[clamp(11px,1.9cqw,17px)] leading-snug">
          <b className="text-coral">{cur.title}.</b> <span className="text-soft">{cur.text}</span>
        </div>
      </div>

      <div className={`${W} flex flex-wrap items-center gap-x-3 gap-y-2`}>
        <button
          type="button"
          onClick={() => (player.playing ? stopDemo() : playDemo())}
          className="inline-flex min-h-11 min-w-28 items-center justify-center gap-2 border-2 border-coral bg-coral px-4 font-bold text-ink hover:bg-transparent hover:text-coral"
        >
          <span aria-hidden="true" className={player.playing ? "flex gap-1" : "block border-y-[7px] border-l-[11px] border-y-transparent border-l-current"}>
            {player.playing && (
              <>
                <i className="block h-3.5 w-1.5 bg-current" />
                <i className="block h-3.5 w-1.5 bg-current" />
              </>
            )}
          </span>
          {player.playing ? "Pause" : sec > 0 ? "Resume" : "Play"}
        </button>
        <span className="text-sm tabular-nums text-soft">
          {fmt(sec)} / {fmt(TOTAL)}
        </span>
        <input
          type="range"
          min={0}
          max={TOTAL}
          step={1}
          value={sec}
          onChange={(e) => jump(Number(e.target.value))}
          aria-label="Demo timeline"
          aria-valuetext={`${fmt(sec)}, ${cur.title}`}
          className="order-last h-8 min-w-0 basis-full cursor-pointer accent-mint sm:order-none sm:basis-0 sm:flex-1"
        />
        <div role="group" aria-label="Playback speed" className="flex">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={player.speed === s}
              onClick={() => (player.playing ? playDemo(s) : playDemo(s))}
              className={`min-h-11 min-w-11 border-2 px-2 font-bold ${
                player.speed === s ? "border-mint bg-mint text-ink" : "border-line text-soft hover:border-mint hover:text-mint"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <ol className={`${W} grid grid-cols-5 gap-1 text-sm`}>
        {DEMO.map((d, k) => (
          <li key={d.t}>
            <button
              type="button"
              onClick={() => jump(d.t)}
              aria-current={k === idx ? "step" : undefined}
              className={`block min-h-11 w-full border-t-4 pt-1 text-left ${k === idx ? "border-mint text-mint" : "border-line text-soft hover:text-text"}`}
            >
              <b className="block tabular-nums">{fmt(d.t)}</b>
              <span className="hidden leading-tight sm:block">{d.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ============ 8. Roadmap ============ */

const PHASES = [
  { k: "Now", t: "Hackathon", d: "Capture, tracker, fit check, voice mock and the debrief-to-drill loop on phone and web.", h: "lg:min-h-[14rem]", c: "bg-ink text-text" },
  { k: "Next", t: "v1", d: "Native apps, browser extension, email forwarding, follow-up reminders.", h: "lg:min-h-[19rem]", c: "bg-mint-deep text-text" },
  { k: "Then", t: "v2", d: "Tailored drafts with approve-before-send, calendar sync, recruiter reply drafts.", h: "lg:min-h-[24rem]", c: "bg-mint text-ink" },
];

export function Roadmap() {
  return (
    <Slide id="roadmap" tag="Roadmap" tone="paper">
      <Reveal>
        <h2 className={`${H2} max-w-[24ch]`}>From hackathon to an agent that applies with you</h2>
      </Reveal>
      <ol className="mt-8 grid gap-3 lg:grid-cols-3 lg:items-end">
        {PHASES.map((ph, i) => (
          <motion.li
            key={ph.k}
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            whileInView={{ clipPath: "inset(0% 0 0 0)" }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ delay: i * 0.15, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
            className={`border-2 border-ink p-5 ${ph.h} ${ph.c}`}
          >
            <p className="text-sm font-bold opacity-80">{ph.k}</p>
            <h3 className="my-2 text-4xl">{ph.t}</h3>
            <p>{ph.d}</p>
          </motion.li>
        ))}
      </ol>
    </Slide>
  );
}

/* ============ 9. Success ============ */

const METRICS: [GlyphName, string, string][] = [
  ["track", "Fewer missed follow-ups", "Overdue follow-ups per active application go down."],
  ["prepare", "Faster prep", "Minutes from interview invite to a ready plan."],
  ["learn", "Weak spots fixed", "Fewer debriefs flag the same gap after its drill."],
  ["check", "Advice people trust", "How often users open the cited source."],
];

export function Success() {
  return (
    <Slide id="success" tag="How we measure it">
      <Reveal>
        <h2 className={H2}>How we will know it works</h2>
      </Reveal>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS.map(([g, t, d], i) => (
          <motion.li
            key={t}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="pixel-cell p-5 !border-t-4 !border-t-coral"
          >
            <Glyph name={g} className="mb-4 size-8 text-mint" />
            <h3 className="mb-2 text-2xl">{t}</h3>
            <p className="text-sm text-soft">{d}</p>
          </motion.li>
        ))}
      </ul>
    </Slide>
  );
}

/* ============ 10. Close ============ */

export function Close() {
  return (
    <Slide id="close" tag="Pace">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Reveal>
            <p className="font-display text-[clamp(5.5rem,20vw,16rem)] leading-[0.85]">Pace</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[40ch] text-lg text-soft sm:text-xl">Your personal job search agent, on every device you search from.</p>
          </Reveal>
          <Reveal delay={0.2} className="mt-8">
            <button
              type="button"
              onClick={() => goTo("hero")}
              className="min-h-12 border-2 border-coral bg-coral px-5 py-3 font-bold text-ink shadow-[4px_4px_0_var(--color-mint)] transition-transform duration-100 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Back to the first slide
            </button>
          </Reveal>
        </div>
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 12 }}
          className="mx-auto w-[min(60vw,300px)] lg:col-span-4 lg:w-full"
        >
          <div className="drift">
            <Mascot className="w-full" label="Pace, waving its flag" />
          </div>
        </motion.div>
      </div>
    </Slide>
  );
}
