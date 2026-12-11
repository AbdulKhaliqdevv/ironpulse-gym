import { useEffect, useState } from "react";
import { AppProvider } from "./context";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About, { CtaBand, Marquee, StatsStrip } from "./components/About";
import Programs from "./components/Programs";
import Schedule, { BookingsDialog } from "./components/Schedule";
import Trainers from "./components/Trainers";
import Tools from "./components/Tools";
import Pricing, { JoinDialog } from "./components/Pricing";
import { Faq, Testimonials } from "./components/Community";
import Contact from "./components/Contact";
import Footer, { FloatingActions, Toasts } from "./components/Footer";

/* Below-the-fold sections are mounted one per idle slot after the first paint.
   Rendering the whole page in one go was a single ~600 ms task; now the hero appears first and the
   rest follows in small pieces. Each placeholder keeps the section's height so nothing jumps. */
const LATER = [
  [About, "about"], [Programs, "programs"], [CtaBand, ""], [Schedule, "schedule"], [Trainers, "trainers"],
  [Tools, "tools"], [Pricing, "pricing"], [Testimonials, "stories"], [Faq, "faq"], [Contact, "contact"],
];

/** Jump straight to a section. Sections that are off-screen use content-visibility, so their real height is only known once they are drawn:
 *  a smooth scroll through them lands hundreds of pixels away from the target. A jump has no such drift, but drawing the section just
 *  above the target can still move it a little, so the position is checked again a few times (stops as soon as it holds still). */
function jumpTo(el, tries = 5) {
  el.scrollIntoView({ behavior: "instant", block: "start" });
  if (tries <= 0) return;
  setTimeout(() => {
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (Math.abs(el.getBoundingClientRect().top - pad) > 2) jumpTo(el, tries - 1);
  }, 70);
}

function useProgressive(total) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= total) return;
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 40));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(() => setN((v) => v + 1), { timeout: 400 });
    return () => cancel(id);
  }, [n, total]);
  return n;
}

export default function App() {
  const mounted = useProgressive(LATER.length);
  const ready = mounted >= LATER.length;

  // a link like /#tools must still land on its section after a refresh
  useEffect(() => {
    if (!ready || !location.hash) return;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) jumpTo(el);
  }, [ready]);

  // every in-page link (menu, hero buttons, footer) jumps to its section and updates the address
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = decodeURIComponent(a.getAttribute("href").slice(1));
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      history.replaceState(null, "", "#" + id);
      // the mobile menu locks the page scroll while it is open: give it a moment to unlock first
      setTimeout(() => jumpTo(el), 80);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <AppProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar ready={ready} />
      <main id="main">
        <Hero />
        <Marquee />
        <StatsStrip />
        {LATER.map(([Section, id], i) =>
          i < mounted ? <Section key={i} /> : <div key={i} id={id || undefined} className="section-placeholder" aria-hidden="true" />
        )}
      </main>
      {ready && <Footer />}
      {ready && <FloatingActions />}
      {ready && <BookingsDialog />}
      {ready && <JoinDialog />}
      <Toasts />
    </AppProvider>
  );
}
