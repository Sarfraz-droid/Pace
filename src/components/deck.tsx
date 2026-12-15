import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  type MotionValue,
} from "motion/react";
import type { Mood } from "./pixel";

export type SlideDef = { id: string; label: string; short: string; mood: Mood };

export const SLIDES: SlideDef[] = [
  { id: "hero", label: "Meet Switchboard", short: "Meet Switchboard", mood: "idle" },
  { id: "problem", label: "The problem", short: "Problem", mood: "right" },
  { id: "loop", label: "How it works", short: "How it works", mood: "idle" },
  { id: "voice", label: "Voice prep", short: "Voice prep", mood: "listen" },
  { id: "platforms", label: "Every platform", short: "Platforms", mood: "left" },
  { id: "scope", label: "Hackathon scope", short: "Scope", mood: "right" },
  { id: "demo", label: "The three-minute demo", short: "Demo", mood: "idle" },
  { id: "roadmap", label: "Roadmap", short: "Roadmap", mood: "right" },
  { id: "success", label: "How we measure it", short: "Success", mood: "left" },
  { id: "close", label: "Switchboard", short: "Switchboard", mood: "idle" },
];

/* ---------- scroll progress across the whole deck ---------- */

export function useDeckProgress() {
  const { scrollY } = useScroll();
  const pos = useMotionValue(0);
  const [active, setActive] = useState(0);
  const tops = useRef<number[]>([]);
  const activeRef = useRef(0);

  const update = useCallback(
    (y: number) => {
      const t = tops.current;
      if (!t.length) return;
      const probe = y + window.innerHeight * 0.4;
      let i = 0;
      for (let k = 0; k < t.length; k++) if (probe >= t[k]) i = k;
      const last = t.length - 1;
      const end = i < last ? t[i + 1] : t[i] + 1;
      const frac = i < last ? Math.min(1, Math.max(0, (probe - t[i]) / (end - t[i]))) : 0;
      pos.set((i + frac) / last);
      if (activeRef.current !== i) {
        activeRef.current = i;
        setActive(i);
      }
    },
    [pos],
  );

  useEffect(() => {
    const measure = () => {
      tops.current = SLIDES.map(({ id }) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      update(window.scrollY);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("load", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", measure);
    };
  }, [update]);

  useMotionValueEvent(scrollY, "change", update);

  return { pos, active };
}

/* ---------- demo auto-play: scrolls the pinned demo like a video ---------- */

const DEMO_SECONDS = 180;
type PlayerState = { playing: boolean; speed: number };
let snap: PlayerState = { playing: false, speed: 3 };
let run: { stop: () => void } | null = null;
const subs = new Set<() => void>();
const setSnap = (next: Partial<PlayerState>) => {
  snap = { ...snap, ...next };
  subs.forEach((f) => f());
};
const jumpTo = (y: number) => window.scrollTo({ top: y, behavior: "instant" });

export function stopDemo() {
  run?.stop();
  run = null;
  if (snap.playing) setSnap({ playing: false });
}

export function playDemo(speed = snap.speed) {
  const el = document.getElementById("demo");
  if (!el) return;
  run?.stop();
  const start = el.getBoundingClientRect().top + window.scrollY;
  const end = start + el.offsetHeight - window.innerHeight;
  const y = window.scrollY;
  setSnap({ playing: true, speed });

  const linear = (from: number) => {
    const secs = ((end - from) / (end - start)) * (DEMO_SECONDS / speed);
    run = animate(from, end, {
      duration: Math.max(0.1, secs),
      ease: "linear",
      onUpdate: jumpTo,
      onComplete: () => {
        run = null;
        setSnap({ playing: false });
      },
    });
  };

  if (y >= start - 2 && y < end - 4) linear(y);
  else
    run = animate(y, start + 1, {
      duration: 0.9,
      ease: "easeInOut",
      onUpdate: jumpTo,
      onComplete: () => linear(start + 1),
    });
}

export function useDemoPlayer() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => snap,
  );
}

if (typeof window !== "undefined") {
  // any manual scroll gesture takes control back from the player
  const stop = () => snap.playing && stopDemo();
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchmove", stop, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key) && !(e.target as HTMLElement)?.closest?.("button,a")) stop();
  });
}

export function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}

/** Scroll a pinned section so that step `i` of `n` is active. */
export function goToStep(el: HTMLElement | null, i: number, n: number) {
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const travel = el.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + ((i + 0.5) / n) * travel });
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => (typeof window === "undefined" ? false : window.matchMedia(query).matches));
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** Index of the active step for a 0..1 progress value. */
export function useStep(progress: MotionValue<number>, n: number) {
  const [step, setStep] = useState(0);
  useMotionValueEvent(progress, "change", (v) => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    setStep((s) => (s === i ? s : i));
  });
  return step;
}

/* ---------- layout pieces ---------- */

export type Tone = "dark" | "coral" | "paper";

const TONE: Record<Tone, string> = {
  dark: "bg-ink text-text grid-floor",
  coral: "bg-coral text-ink on-coral",
  paper: "bg-mint-pale text-ink on-paper",
};

function Frame({ tag, children }: { tag: string; children: ReactNode }) {
  return (
    <div className="relative mx-auto flex h-full min-h-0 w-full max-w-[var(--container)] flex-1 flex-col px-3 py-3 sm:px-6 lg:px-14 lg:py-6">
      <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-6 pt-4 sm:px-8 lg:px-10 lg:pb-8">
        <span className="bracket tl" />
        <span className="bracket tr" />
        <span className="bracket bl" />
        <span className="bracket br" />
        <div className="mb-5 flex items-center gap-3 text-sm opacity-80 lg:mb-8">
          <span className="font-bold">{tag}</span>
          <span className="h-px flex-1 bg-current opacity-40" />
        </div>
        {children}
      </div>
    </div>
  );
}

export function Slide({
  id,
  tag,
  tone = "dark",
  children,
  className = "",
}: {
  id: string;
  tag: string;
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-label={tag}
      className={`relative flex min-h-[100svh] flex-col pt-[var(--nav-h)] ${TONE[tone]} ${className}`}
    >
      <div className="flex flex-1 flex-col">
        <Frame tag={tag}>
          <div className="flex flex-1 flex-col justify-center">{children}</div>
        </Frame>
      </div>
    </section>
  );
}

/** A tall section whose inner stage stays pinned while scroll drives `progress`. */
export function Pinned({
  id,
  tag,
  length,
  tone = "dark",
  children,
}: {
  id: string;
  tag: string;
  length: number;
  tone?: Tone;
  children: (progress: MotionValue<number>, el: RefObject<HTMLElement | null>) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section
      id={id}
      ref={ref}
      aria-label={tag}
      style={{ height: `${length * 100}svh` }}
      className={`relative ${TONE[tone]}`}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-[var(--rail-h)] pt-[var(--nav-h)] lg:pb-0">
        <Frame tag={tag}>
          <div className="flex min-h-0 flex-1 flex-col justify-center">{children(scrollYProgress, ref)}</div>
        </Frame>
      </div>
    </section>
  );
}

export function Reveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  tone = "dark",
  onClick,
}: {
  href: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "ghost";
  tone?: Tone;
}) {
  const base =
    "inline-flex min-h-12 items-center justify-center border-2 px-5 py-3 text-base font-bold transition-transform duration-100 ease-out active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";
  const look =
    variant === "primary"
      ? "border-coral bg-coral text-ink shadow-[4px_4px_0_var(--color-mint)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_var(--color-mint)]"
      : tone === "dark"
        ? "border-line bg-transparent text-text hover:border-mint hover:text-mint"
        : "border-ink bg-transparent text-ink hover:bg-ink hover:text-text";
  return (
    <a
      href={href}
      className={`${base} ${look}`}
      onClick={
        onClick
          ? (e) => {
              e.preventDefault();
              onClick();
            }
          : undefined
      }
    >
      {children}
    </a>
  );
}
