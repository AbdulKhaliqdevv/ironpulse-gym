import { useState } from "react";
import { CATEGORIES, PROGRAMS } from "../data/programs";
import { Reveal, Tilt } from "./Effects";
import Modal from "./Modal";
import { useApp } from "../context";

export default function Programs() {
  const { setScheduleProgram } = useApp();
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState(null);
  const list = PROGRAMS.filter((p) => cat === "all" || p.category === cat);

  const viewClasses = (id) => {
    setScheduleProgram(id);
    setOpen(null);
    setTimeout(() => document.getElementById("schedule")?.scrollIntoView({ behavior: "smooth" }), 60);
  };

  return (
    <section id="programs" className="section section--alt" aria-labelledby="programs-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Programs</p></Reveal>
          <Reveal delay={0.05}><h2 id="programs-title" className="section-title">Train your <span className="hl">way</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">Six coached programs for every goal and fitness level. Tap a card for details.</p></Reveal>
        </div>

        <div className="filters" role="group" aria-label="Filter programs">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" className={"chip-btn" + (cat === c.id ? " on" : "")} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>

        <div className="cards">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={0.06 * i}>
              <Tilt as="button" type="button" className="program" max={7} onClick={() => setOpen(p)} aria-haspopup="dialog">
                <img src={p.image} alt={p.alt} width="900" height="600" loading="lazy" decoding="async" />
                <span className="program__shade" aria-hidden="true" />
                <span className="program__tag">{p.level}</span>
                <span className="program__body">
                  <span className="program__name">{p.name}</span>
                  <span className="program__line">{p.tagline}</span>
                  <span className="program__meta"><i className="bi bi-clock" aria-hidden="true" /> {p.minutes} min <i className="bi bi-fire" aria-hidden="true" /> {p.kcal} kcal</span>
                </span>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name} wide>
          {open && (
            <div className="detail">
              <img src={open.image} alt={open.alt} width="900" height="600" decoding="async" />
              <div>
                <p className="eyebrow">{open.tagline}</p>
                <p>{open.description}</p>
                <ul className="ticks">
                  {open.benefits.map((b) => (<li key={b}><i className="bi bi-check2-circle" aria-hidden="true" /> {b}</li>))}
                </ul>
                <p className="muted small">{open.level} &bull; {open.minutes} min &bull; about {open.kcal} kcal</p>
                <button type="button" className="btn btn--volt" onClick={() => viewClasses(open.id)} data-autofocus>See {open.name} classes</button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
}
