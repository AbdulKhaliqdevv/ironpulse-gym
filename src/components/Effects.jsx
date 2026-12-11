import { useEffect, useRef, useState } from "react";
import { canHover, prefersReducedMotion, subscribe } from "../lib/scrollStore";

/** Fades and slides children in when they enter the viewport. */
let observer;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
  }
  return observer;
}
export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    getObserver().observe(el);
    return () => observer && observer.unobserve(el);
  }, []);
  return (
    <Tag ref={ref} className={"reveal " + className} style={{ "--d": delay + "s" }} {...rest}>
      {children}
    </Tag>
  );
}

/** 3D pointer tilt with a moving glare. Mouse only; touch and reduced-motion get a flat card. */
export function Tilt({ as: Tag = "div", max = 8, className = "", children, ...rest }) {
  const ref = useRef(null);
  const enabled = useRef(false);
  useEffect(() => {
    enabled.current = canHover() && !prefersReducedMotion();
  }, []);
  const move = (e) => {
    if (!enabled.current) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.classList.remove("resting");
    el.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
    el.style.setProperty("--rx", `${-(py - 0.5) * max * 2}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("resting");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };
  return (
    <Tag ref={ref} className={"tilt " + className} onPointerMove={move} onPointerLeave={leave} {...rest}>
      {children}
      <span className="tilt__glare" aria-hidden="true" />
    </Tag>
  );
}

/** Counts up to a number the first time it scrolls into view. */
export function Counter({ to, suffix = "", decimals = 0 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(prefersReducedMotion() ? to : 0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min((now - t0) / 1600, 1);
          setValue(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/** Background image that moves slower than the page. `speed` 0.2 = moves 20% of the scroll distance. */
export function ParallaxBg({ src, alt = "", speed = 0.2, className = "", width, height, priority = false }) {
  const wrap = useRef(null);
  const img = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const w = wrap.current;
    const i = img.current;
    return subscribe((_, vh) => {
      const r = w.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const offset = (r.top + r.height / 2 - vh / 2) * speed;
      i.style.transform = `translate3d(0, ${-offset}px, 0) scale(1.18)`;
    });
  }, [speed]);
  return (
    <div ref={wrap} className={"parallax " + className} aria-hidden="true">
      <img
        ref={img}
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchpriority={priority ? "high" : undefined}
      />
    </div>
  );
}
