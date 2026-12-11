import { useEffect, useRef, useState } from "react";
import { FAQS, TESTIMONIALS } from "../data/content";
import { Reveal } from "./Effects";
import { prefersReducedMotion } from "../lib/scrollStore";

export function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = TESTIMONIALS.length;
  const autoplay = useRef(!prefersReducedMotion()).current;

  useEffect(() => {
    if (!autoplay || paused) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 6500);
    return () => clearInterval(id);
  }, [paused, autoplay, n]);

  const t = TESTIMONIALS[i];
  return (
    <section id="stories" className="section" aria-labelledby="stories-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Member stories</p></Reveal>
          <Reveal delay={0.05}><h2 id="stories-title" className="section-title">Real people. <span className="hl">Real results.</span></h2></Reveal>
        </div>
        <div className="slider" role="region" aria-roledescription="carousel" aria-label="Member stories" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <figure className="story" key={i} aria-live={paused ? "polite" : "off"}>
            <span className="story__result">{t.result}</span>
            <div className="stars" role="img" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}</div>
            <blockquote><p>{t.text}</p></blockquote>
            <figcaption><b>{t.name}</b><span>{t.role}</span></figcaption>
          </figure>
          <div className="slider__nav">
            <button type="button" className="icon-btn" aria-label="Previous story" onClick={() => setI((i - 1 + n) % n)}><i className="bi bi-arrow-left" aria-hidden="true" /></button>
            <div className="dots">
              {TESTIMONIALS.map((_, k) => (<button key={k} type="button" aria-label={`Show story ${k + 1}`} aria-current={k === i} className={k === i ? "on" : ""} onClick={() => setI(k)} />))}
            </div>
            <button type="button" className="icon-btn" aria-label="Next story" onClick={() => setI((i + 1) % n)}><i className="bi bi-arrow-right" aria-hidden="true" /></button>
          </div>
        </div>
        <p className="muted small center">Names and results shown are sample content for this demo.</p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="section section--alt" aria-labelledby="faq-title">
      <div className="container narrow">
        <div className="section-head">
          <Reveal><p className="eyebrow">FAQ</p></Reveal>
          <Reveal delay={0.05}><h2 id="faq-title" className="section-title">Got <span className="hl">questions?</span></h2></Reveal>
        </div>
        <div className="faq">
          {FAQS.map((f, k) => (
            <Reveal key={f.q} delay={0.04 * k}>
              <details>
                <summary>{f.q}<i className="bi bi-plus-lg" aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
