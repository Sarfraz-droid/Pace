import { MotionConfig } from "motion/react";
import { Nav, Rail } from "./components/chrome";
import { useDeckProgress } from "./components/deck";
import { Close, Demo, Hero, Loop, Platforms, Problem, Roadmap, Scope, Success, Voice } from "./components/slides";

export default function App() {
  const { pos, active } = useDeckProgress();
  return (
    <MotionConfig reducedMotion="user">
      <div className="scanlines">
        <a href="#problem" className="skip-link">
          Skip the intro
        </a>
        <Nav active={active} />
        <Rail pos={pos} active={active} />
        <main>
          <Hero />
          <Problem />
          <Loop />
          <Voice />
          <Platforms />
          <Scope />
          <Demo />
          <Roadmap />
          <Success />
          <Close />
        </main>
      </div>
    </MotionConfig>
  );
}
