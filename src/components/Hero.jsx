import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import { ParallaxBg } from "./Effects";
import { prefersReducedMotion } from "../lib/scrollStore";

const HeroScene = lazy(() => import("./HeroScene"));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* Light inline illustration shown until the live 3D scene has loaded. */
function DumbbellArt() {
  return (
    <svg viewBox="0 0 420 220" className="dumbbell-art" focusable="false">
      <defs>
        <linearGradient id="da-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b7384" /><stop offset="1" stopColor="#2a2f3a" /></linearGradient>
        <linearGradient id="da-volt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dcff5a" /><stop offset="1" stopColor="#93b816" /></linearGradient>
        <linearGradient id="da-bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9edf3" /><stop offset="1" stopColor="#8a93a3" /></linearGradient>
      </defs>
      <g transform="rotate(-14 210 110)">
        <rect x="100" y="100" width="220" height="20" rx="8" fill="url(#da-bar)" />
        <rect x="160" y="97" width="100" height="26" rx="6" fill="#14171d" />
        <path d="M68 52 L102 40 L122 62 L122 158 L102 180 L68 168 Z" fill="url(#da-metal)" />
        <path d="M24 70 L52 60 L68 78 L68 142 L52 160 L24 150 Z" fill="url(#da-volt)" />
        <path d="M352 52 L318 40 L298 62 L298 158 L318 180 L352 168 Z" fill="url(#da-metal)" />
        <path d="M396 70 L368 60 L352 78 L352 142 L368 160 L396 150 Z" fill="url(#da-volt)" />
      </g>
    </svg>
  );
}

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <div className="scene3d-fallback" aria-hidden="true" /> : this.props.children;
  }
}

export default function Hero() {
  const hero = useRef(null);
  const stage = useRef(null);
  const [mount3d, setMount3d] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false); // true once the live 3D canvas exists
  const still = useRef(prefersReducedMotion()).current;
  const small = typeof window !== "undefined" && window.innerWidth < 700;

  // Load the heavy 3D chunk (about 820 KB of three.js) on the first user interaction, or after 10 s of idling.
  // This keeps the first paint and the main thread free; the soft glow fallback shows until then.
  useEffect(() => {
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      cleanup();
      // the WebGL probe creates a GPU context (slow), so it runs only now, not at page load
      if (hasWebGL()) setMount3d(true);
    };
    // "wheel" (not "scroll") so only real user gestures count, not programmatic scrolling
    const events = ["pointerdown", "keydown", "touchstart", "wheel"]; // deliberate gestures only, not mouse jiggles
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
    };
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }));
    const timer = setTimeout(start, 10000);
    return cleanup;
  }, []);

  // pause rendering when the hero is scrolled out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(hero.current);
    return () => io.disconnect();
  }, []);

  // mouse parallax for the background layers
  const onMove = (e) => {
    if (still) return;
    const r = hero.current.getBoundingClientRect();
    hero.current.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    hero.current.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <section id="home" className="hero" ref={hero} onPointerMove={onMove} aria-labelledby="hero-title">
      <ParallaxBg src="/hero.webp" speed={0.28} className="hero__photo" width={1200} height={800} priority />
      <div className="hero__shade" aria-hidden="true" />
      <div className="hero__grid-lines" aria-hidden="true" />
      <svg className="hero__word" viewBox="0 0 560 160" aria-hidden="true" focusable="false">
        <text x="0" y="148" fontFamily="Impact, 'Arial Narrow', Arial, sans-serif" fontSize="176" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.6">IRON</text>
      </svg>
      <div className="hero__glow hero__glow--a" aria-hidden="true" />
      <div className="hero__glow hero__glow--b" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow hero-in">Open daily 5 AM to 11 PM</p>
          <h1 id="hero-title" className="hero__title hero-in" style={{ "--d": "0.08s" }}>
            Forge your <span className="hl">strongest</span> self.
          </h1>
          <p className="hero__lead hero-in" style={{ "--d": "0.16s" }}>
            Premium equipment, certified coaches and 40+ weekly classes. Book a session, track your numbers and build the body you want, one rep at a time.
          </p>
          <div className="hero__cta hero-in" style={{ "--d": "0.24s" }}>
            <a className="btn btn--volt btn--lg" href="#contact">Start free trial <i className="bi bi-arrow-right" aria-hidden="true" /></a>
            <a className="btn btn--ghost btn--lg" href="#schedule"><i className="bi bi-calendar-check" aria-hidden="true" /> Book a class</a>
          </div>
          <ul className="hero__stats hero-in" style={{ "--d": "0.32s" }}>
            <li><strong>40+</strong><span>Weekly classes</span></li>
            <li><strong>25</strong><span>Expert coaches</span></li>
            <li><strong>5 AM</strong><span>Earliest session</span></li>
          </ul>
        </div>

        <div className="hero__stage" ref={stage}>
          <div className={"scene3d-fallback" + (ready ? " is-hidden" : "")} aria-hidden="true"><DumbbellArt /></div>
          {mount3d && (
            <SceneBoundary>
              <Suspense fallback={null}>
                <HeroScene active={visible} still={still} small={small} onReady={() => setReady(true)} />
              </Suspense>
            </SceneBoundary>
          )}
          <div className="chip chip--a" aria-hidden="true"><i className="bi bi-heart-pulse-fill" /> <span><b>148</b> bpm</span></div>
          <div className="chip chip--b" aria-hidden="true"><i className="bi bi-fire" /> <span><b>612</b> kcal</span></div>
          <div className="chip chip--c" aria-hidden="true"><i className="bi bi-trophy-fill" /> <span>New PR <b>+5 kg</b></span></div>
        </div>
      </div>

      <a href="#about" className="hero__scroll" aria-label="Scroll to content"><i className="bi bi-mouse" aria-hidden="true" /></a>
    </section>
  );
}
