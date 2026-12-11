/* One shared scroll listener for the whole page. Components subscribe and write transforms only. */

const subs = new Set();
let ticking = false;

function update() {
  ticking = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.documentElement.style.setProperty("--progress", (max > 0 ? Math.min(1, y / max) : 0).toFixed(4));
  subs.forEach((fn) => fn(y, window.innerHeight));
}
function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

export function subscribe(fn) {
  if (subs.size === 0) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }
  subs.add(fn);
  fn(window.scrollY, window.innerHeight);
  return () => {
    subs.delete(fn);
    if (subs.size === 0) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  };
}

const hasWindow = typeof window !== "undefined"; // false while pre-rendering at build time
export const prefersReducedMotion = () => hasWindow && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const canHover = () => hasWindow && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
