import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import { Mascot } from "./pixel";
import { SLIDES, goTo, useMediaQuery } from "./deck";

const NAV_LINKS = SLIDES.filter((s) => !["hero", "success", "close"].includes(s.id));

export function Nav({ active }: { active: number }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] border-b-2 border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[var(--container)] items-center justify-between px-4 lg:px-14">
          <a href="#hero" className="flex items-center gap-2 font-display text-2xl text-text">
            <Mascot flag={false} className="aspect-[16/19] h-6" />
            Switchboard
          </a>
          <nav aria-label="Slides" className="hidden items-center gap-6 text-sm lg:flex">
            {NAV_LINKS.map((s) => {
              const on = SLIDES[active].id === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={on ? "true" : undefined}
                  className={`border-b-2 py-1 transition-colors duration-100 ${
                    on ? "border-mint text-mint" : "border-transparent text-soft hover:text-text"
                  }`}
                >
                  {s.short}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="min-h-11 border-2 border-line px-4 text-sm font-bold text-text hover:border-mint hover:text-mint lg:hidden"
          >
            Slides
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="All slides"
            className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-ink grid-floor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <div className="mx-auto flex min-h-full max-w-xl flex-col px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl">Slides</span>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  className="min-h-11 border-2 border-line px-4 text-sm font-bold hover:border-coral hover:text-coral"
                >
                  Close
                </button>
              </div>
              <ul className="mt-6 grid gap-2 pb-6">
                {SLIDES.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        requestAnimationFrame(() => goTo(s.id));
                      }}
                      aria-current={i === active ? "true" : undefined}
                      className={`flex min-h-14 w-full items-center gap-4 border-2 px-4 text-left font-display text-2xl ${
                        i === active ? "border-mint bg-panel text-mint" : "border-line text-text hover:border-mint"
                      }`}
                    >
                      <Mascot flag={false} mood={s.mood} className="aspect-[16/19] h-7 shrink-0" />
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Progress rail: pixel Switchboard rides it as the deck scrolls and changes face per slide. */
export function Rail({ pos, active }: { pos: MotionValue<number>; active: number }) {
  const vertical = useMediaQuery("(min-width: 1024px)");
  const trackRef = useRef<HTMLDivElement>(null);
  const [len, setLen] = useState(0);
  const size = vertical ? 24 : 20;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const read = () => setLen(vertical ? el.clientHeight : el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vertical]);

  const travel = Math.max(0, len - size);
  const offset = useTransform(pos, (v) => v * travel);
  const last = SLIDES.length - 1;

  return (
    <nav
      aria-label="Deck progress"
      className={
        vertical
          ? "fixed right-3 top-1/2 z-40 h-[62svh] w-8 -translate-y-1/2"
          : "fixed inset-x-0 bottom-0 z-40 h-[var(--rail-h)] border-t-2 border-line bg-ink/90 px-5 backdrop-blur"
      }
    >
      <div ref={trackRef} className="relative h-full w-full">
        <span
          aria-hidden="true"
          className={vertical ? "absolute bottom-0 left-1/2 top-0 w-0.5 bg-line" : "absolute inset-x-0 top-1/2 h-0.5 bg-line"}
        />
        {SLIDES.map((s, i) => {
          const at = size / 2 + (i / last) * travel;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(s.id)}
              aria-label={s.label}
              aria-current={i === active ? "true" : undefined}
              style={vertical ? { top: at } : { left: at }}
              className={`group absolute flex size-6 items-center justify-center ${
                vertical ? "left-1/2 -translate-x-1/2 -translate-y-1/2" : "top-1/2 -translate-x-1/2 -translate-y-1/2"
              }`}
            >
              <span className={`block size-2 ${i <= active ? "bg-mint" : "bg-line"}`} />
              {vertical && (
                <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap border-2 border-line bg-panel px-2 py-1 text-xs text-text opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {s.short}
                </span>
              )}
            </button>
          );
        })}
        <motion.div
          aria-hidden="true"
          style={vertical ? { y: offset, width: size, height: size } : { x: offset, width: size, height: size }}
          className={`pointer-events-none absolute ${vertical ? "left-1/2 top-0 -ml-3" : "left-0 top-1/2 -mt-2.5"}`}
        >
          <motion.div
            key={active}
            initial={{ y: -5 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 18 }}
            className="size-full"
          >
            <Mascot flag={false} mood={SLIDES[active].mood} className="size-full" />
          </motion.div>
        </motion.div>
      </div>
    </nav>
  );
}
