import { useEffect, useState } from "react";
import { Counter, ParallaxBg, Reveal, Tilt } from "./Effects";
import { FEATURES, MARQUEE } from "../data/content";
import racks from "../assets/facility-racks.webp";
import cardio from "../assets/prog-cardio.webp";
import band from "../assets/band.webp";
import { endOfMonth, timeLeft } from "../lib/time";
import { useApp } from "../context";

export function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee-wrap">
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {items.map((w, i) => (
            <span key={i}>{w}<i className="bi bi-lightning-charge-fill" /></span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StatsStrip() {
  return (
    <section className="stats" aria-label="IronPulse in numbers">
      <div className="container stats__grid">
        <Reveal><strong><Counter to={12} suffix="K+" /></strong><span className="stats__label">Active members</span></Reveal>
        <Reveal delay={0.08}><strong><Counter to={40} suffix="+" /></strong><span className="stats__label">Classes every week</span></Reveal>
        <Reveal delay={0.16}><strong><Counter to={25} /></strong><span className="stats__label">Certified coaches</span></Reveal>
        <Reveal delay={0.24}><strong><Counter to={98} suffix="%" /></strong><span className="stats__label">Member satisfaction</span></Reveal>
      </div>
    </section>
  );
}

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container about">
        <div className="about__media">
          <Reveal>
            <Tilt className="about__photo" max={5}>
              <img src={racks} width="1100" height="733" loading="lazy" decoding="async" alt="Rows of dumbbells on a rack in a bright gym" />
            </Tilt>
          </Reveal>
          <Reveal delay={0.15} className="about__badge">
            <strong>10+</strong>
            <span>years of building<br />stronger people</span>
          </Reveal>
          <Reveal delay={0.25} className="about__mini">
            <img src={cardio} width="900" height="600" loading="lazy" decoding="async" alt="Modern cardio floor with bikes and machines" />
          </Reveal>
        </div>

        <div className="about__copy">
          <Reveal><p className="eyebrow">Why IronPulse</p></Reveal>
          <Reveal delay={0.05}><h2 id="about-title" className="section-title">A gym built around <span className="hl">your</span> progress</h2></Reveal>
          <Reveal delay={0.1}><p className="muted">We combine serious equipment with real coaching. Whether you lift your first barbell or chase a new personal record, you get a plan, a coach and a community that pushes you forward.</p></Reveal>
          <ul className="features">
            {FEATURES.map((f, i) => (
              <Reveal as="li" key={f.title} delay={0.05 * i} className="feature">
                <span className="feature__icon"><i className={"bi " + f.icon} aria-hidden="true" /></span>
                <div><h3>{f.title}</h3><p>{f.text}</p></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}


export function CtaBand() {
  const { setJoinPlan } = useApp();
  const [left, setLeft] = useState(() => timeLeft(new Date(), endOfMonth()));
  useEffect(() => {
    const id = setInterval(() => setLeft(timeLeft(new Date(), endOfMonth())), 1000);
    return () => clearInterval(id);
  }, []);
  const cell = (v, l) => (
    <div className="count-cell"><strong>{String(v).padStart(2, "0")}</strong><span>{l}</span></div>
  );
  return (
    <section className="band" aria-labelledby="band-title">
      <ParallaxBg src={band} speed={0.3} width={1400} height={933} />
      <div className="band__shade" aria-hidden="true" />
      <div className="container band__inner">
        <Reveal><p className="eyebrow">Monthly offer</p></Reveal>
        <Reveal delay={0.05}><h2 id="band-title" className="band__title">No excuses.<br /><span className="hl">Only reps.</span></h2></Reveal>
        <Reveal delay={0.1}><p className="muted band__text">Join this month and get your first week free plus a personal fitness assessment.</p></Reveal>
        <Reveal delay={0.15}>
          <div className="countdown" role="timer" aria-label="Time left on this month's offer">
            {cell(left.days, "Days")}{cell(left.hours, "Hours")}{cell(left.minutes, "Mins")}{cell(left.seconds, "Secs")}
          </div>
        </Reveal>
        <Reveal delay={0.2}><button type="button" className="btn btn--volt btn--lg" onClick={() => setJoinPlan("pro")}>Claim my free week</button></Reveal>
      </div>
    </section>
  );
}
