import { useState } from "react";
import { TRAINERS } from "../data/trainers";
import { Reveal } from "./Effects";

function TrainerCard({ t }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <article className={"trainer" + (flipped ? " is-flipped" : "")} tabIndex={0} onClick={() => setFlipped((f) => !f)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setFlipped((f) => !f))} aria-label={`${t.name}, ${t.role}. Press to flip for details.`}>
      <div className="trainer__inner">
        <div className="trainer__face trainer__front">
          <div className="avatar" aria-hidden="true"><span>{t.initials}</span></div>
          <h3>{t.name}</h3>
          <p className="role">{t.role}</p>
          <ul className="mini-stats">
            <li><strong>{t.years}</strong><span>years</span></li>
            <li><strong>{t.clients}</strong><span>clients</span></li>
          </ul>
          <span className="hint"><i className="bi bi-arrow-repeat" aria-hidden="true" /> Flip</span>
        </div>
        <div className="trainer__face trainer__back">
          <h3>{t.name}</h3>
          <p>{t.bio}</p>
          <ul className="skills">{t.skills.map((s) => (<li key={s}>{s}</li>))}</ul>
          <p className="small muted"><i className="bi bi-patch-check" aria-hidden="true" /> {t.certs}</p>
        </div>
      </div>
    </article>
  );
}

export default function Trainers() {
  return (
    <section id="trainers" className="section section--alt" aria-labelledby="trainers-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Meet the team</p></Reveal>
          <Reveal delay={0.05}><h2 id="trainers-title" className="section-title">Coaches who <span className="hl">care</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">Certified, experienced and genuinely invested in your results. Tap a card to flip it.</p></Reveal>
        </div>
        <div className="trainers">
          {TRAINERS.map((t, i) => (<Reveal key={t.id} delay={0.07 * i}><TrainerCard t={t} /></Reveal>))}
        </div>
      </div>
    </section>
  );
}
