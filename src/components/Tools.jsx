import { useMemo, useRef, useState } from "react";
import { ACTIVITY, GOALS, bmi, bmiCategory, bmr, calorieTarget, healthyWeightRange, macros, readBody, tdee } from "../lib/fitness";
import { LEVELS, PLAN_GOALS, generatePlan, planToText } from "../lib/workoutPlan";
import { Reveal } from "./Effects";
import { useApp } from "../context";

const TABS = [
  { id: "bmi", label: "BMI", icon: "bi-speedometer2" },
  { id: "calories", label: "Calories & macros", icon: "bi-egg-fried" },
  { id: "plan", label: "Workout plan", icon: "bi-lightning-charge" },
];

function Field({ label, error, id, children }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {children}
      {error && <small className="err" id={id + "-err"}>{error}</small>}
    </label>
  );
}

function BodyInputs({ v, set, errors, withAge }) {
  const imperial = v.unit === "imperial";
  const num = (k) => (e) => set({ ...v, [k]: e.target.value });
  return (
    <>
      <div className="seg" role="group" aria-label="Units">
        <button type="button" className={!imperial ? "on" : ""} aria-pressed={!imperial} onClick={() => set({ ...v, unit: "metric" })}>Metric (kg, cm)</button>
        <button type="button" className={imperial ? "on" : ""} aria-pressed={imperial} onClick={() => set({ ...v, unit: "imperial" })}>Imperial (lb, ft)</button>
      </div>
      <div className="grid2">
        <Field id="t-weight" label={imperial ? "Weight (lb)" : "Weight (kg)"} error={errors.weight}>
          <input id="t-weight" inputMode="decimal" value={v.weight} onChange={num("weight")} aria-invalid={!!errors.weight} aria-describedby={errors.weight ? "t-weight-err" : undefined} />
        </Field>
        {imperial ? (
          <Field id="t-feet" label="Height (ft / in)" error={errors.height}>
            <div className="grid2 tight">
              <input id="t-feet" inputMode="numeric" value={v.feet} onChange={num("feet")} aria-label="Feet" />
              <input inputMode="numeric" value={v.inches} onChange={num("inches")} aria-label="Inches" />
            </div>
          </Field>
        ) : (
          <Field id="t-height" label="Height (cm)" error={errors.height}>
            <input id="t-height" inputMode="decimal" value={v.height} onChange={num("height")} aria-invalid={!!errors.height} aria-describedby={errors.height ? "t-height-err" : undefined} />
          </Field>
        )}
        {withAge && (
          <Field id="t-age" label="Age" error={errors.age}>
            <input id="t-age" inputMode="numeric" value={v.age} onChange={num("age")} aria-invalid={!!errors.age} />
          </Field>
        )}
      </div>
    </>
  );
}

function BmiTool() {
  const [v, set] = useState({ unit: "metric", weight: "70", height: "175", feet: "5", inches: "9" });
  const body = readBody(v);
  const result = body.ok ? (() => { const value = bmi(body.weightKg, body.heightCm); return { value, cat: bmiCategory(value), range: healthyWeightRange(body.heightCm) }; })() : null;
  const pos = result ? Math.min(100, Math.max(0, ((result.value - 15) / 25) * 100)) : 0;
  const rangeText = result && (v.unit === "imperial" ? `${Math.round(result.range.min * 2.20462)} to ${Math.round(result.range.max * 2.20462)} lb` : `${result.range.min} to ${result.range.max} kg`);
  return (
    <div className="tool">
      <form className="form" onSubmit={(e) => e.preventDefault()} noValidate>
        <BodyInputs v={v} set={set} errors={body.ok ? {} : body.errors} />
      </form>
      <div className="result" aria-live="polite">
        {result ? (
          <>
            <p className="result__label">Your BMI</p>
            <p className="result__big">{result.value}</p>
            <p className={"pill pill--" + result.cat.id}>{result.cat.label}</p>
            <div className="gauge" role="img" aria-label={`BMI ${result.value}, ${result.cat.label}`}>
              <i style={{ left: pos + "%" }} />
            </div>
            <div className="gauge__scale" aria-hidden="true"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
            <p className="muted small">A healthy weight for your height is about <b>{rangeText}</b>. BMI is a screening tool and does not measure body fat or muscle.</p>
          </>
        ) : (
          <p className="muted">Enter your weight and height to see your BMI.</p>
        )}
      </div>
    </div>
  );
}

function CalorieTool() {
  const [v, set] = useState({ unit: "metric", weight: "75", height: "175", feet: "5", inches: "9", age: "28", sex: "male", activity: "moderate", goal: "maintain" });
  const body = readBody(v, true);
  const out = useMemo(() => {
    if (!body.ok) return null;
    const b = bmr({ sex: v.sex, weightKg: body.weightKg, heightCm: body.heightCm, age: body.age });
    const t = tdee(b, v.activity);
    const target = calorieTarget(t, v.goal);
    return { b, t, target, m: macros({ calories: target, weightKg: body.weightKg, goal: v.goal }) };
  }, [v, body.ok, body.weightKg, body.heightCm, body.age]);
  const total = out ? out.m.protein * 4 + out.m.carbs * 4 + out.m.fat * 9 : 1;
  return (
    <div className="tool">
      <form className="form" onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="seg" role="group" aria-label="Sex">
          {["male", "female"].map((s) => (<button key={s} type="button" className={v.sex === s ? "on" : ""} aria-pressed={v.sex === s} onClick={() => set({ ...v, sex: s })}>{s === "male" ? "Male" : "Female"}</button>))}
        </div>
        <BodyInputs v={v} set={set} errors={body.ok ? {} : body.errors} withAge />
        <Field id="t-act" label="Activity level">
          <select id="t-act" value={v.activity} onChange={(e) => set({ ...v, activity: e.target.value })}>
            {Object.entries(ACTIVITY).map(([k, a]) => (<option key={k} value={k}>{a.label}</option>))}
          </select>
        </Field>
        <Field id="t-goal" label="Goal">
          <select id="t-goal" value={v.goal} onChange={(e) => set({ ...v, goal: e.target.value })}>
            {Object.entries(GOALS).map(([k, g]) => (<option key={k} value={k}>{g.label}</option>))}
          </select>
        </Field>
      </form>
      <div className="result" aria-live="polite">
        {out ? (
          <>
            <p className="result__label">Daily calories for your goal</p>
            <p className="result__big">{out.target.toLocaleString()} <small>kcal</small></p>
            <p className="muted small">Maintenance {out.t.toLocaleString()} kcal &bull; BMR {out.b.toLocaleString()} kcal</p>
            <ul className="macros">
              {[["Protein", out.m.protein, 4, "p"], ["Carbs", out.m.carbs, 4, "c"], ["Fat", out.m.fat, 9, "f"]].map(([n, g, k, c]) => (
                <li key={n}>
                  <div><span>{n}</span><b>{g} g</b></div>
                  <div className="bar" aria-hidden="true"><i className={"m-" + c} style={{ width: Math.round(((g * k) / total) * 100) + "%" }} /></div>
                </li>
              ))}
            </ul>
            <p className="muted small">Estimates use the Mifflin-St Jeor formula. Check with a doctor or dietitian for medical needs.</p>
          </>
        ) : (
          <p className="muted">Fill in your details to see your calories and macros.</p>
        )}
      </div>
    </div>
  );
}

function PlanTool() {
  const { toast } = useApp();
  const [o, set] = useState({ goal: "muscle", level: "beginner", days: 4 });
  const plan = useMemo(() => generatePlan(o), [o]);
  // one day open at a time (it keeps the section short); "" means every day is closed
  const [openDay, setOpenDay] = useState("Day 1");
  const current = openDay === "" || plan.some((d) => d.label === openDay) ? openDay : plan[0]?.label;
  const copied = useRef(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planToText(plan, o));
      toast("Plan copied to clipboard");
    } catch {
      toast("Could not copy. Select the text instead.", "info");
    }
    copied.current = true;
  };
  return (
    <div className="tool tool--plan">
      <form className="form" onSubmit={(e) => e.preventDefault()}>
        <Field id="p-goal" label="Goal">
          <select id="p-goal" value={o.goal} onChange={(e) => set({ ...o, goal: e.target.value })}>
            {Object.entries(PLAN_GOALS).map(([k, g]) => (<option key={k} value={k}>{g.label}</option>))}
          </select>
        </Field>
        <Field id="p-level" label="Experience">
          <select id="p-level" value={o.level} onChange={(e) => set({ ...o, level: e.target.value })}>
            {Object.entries(LEVELS).map(([k, l]) => (<option key={k} value={k}>{l.label}</option>))}
          </select>
        </Field>
        <div className="field">
          <span id="days-label">Training days per week</span>
          <div className="seg seg--days" role="group" aria-labelledby="days-label">
            {[2, 3, 4, 5, 6].map((d) => (<button key={d} type="button" className={o.days === d ? "on" : ""} aria-pressed={o.days === d} onClick={() => set({ ...o, days: d })}>{d}</button>))}
          </div>
        </div>
        <button type="button" className="btn btn--ghost" onClick={copy}><i className="bi bi-clipboard" aria-hidden="true" /> Copy plan</button>
      </form>
      <div className="result plan" aria-live="polite">
        {plan.map((d) => (
          <details key={d.label} className="day-plan" open={current === d.label}>
            <summary onClick={(e) => { e.preventDefault(); setOpenDay(current === d.label ? "" : d.label); }}><b>{d.label}</b> <span>{d.focus}</span></summary>
            <table>
              <thead><tr><th scope="col">Exercise</th><th scope="col">Sets x reps</th><th scope="col">Rest</th></tr></thead>
              <tbody>
                {d.exercises.map((e) => (<tr key={e.name}><td>{e.name}</td><td>{e.sets} x {e.reps}</td><td>{e.rest}</td></tr>))}
              </tbody>
            </table>
            <p className="muted small"><i className="bi bi-flag" aria-hidden="true" /> {d.finisher}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export default function Tools() {
  const [tab, setTab] = useState("bmi");
  const onKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    if (e.key === "ArrowRight") setTab(TABS[(i + 1) % TABS.length].id);
    if (e.key === "ArrowLeft") setTab(TABS[(i - 1 + TABS.length) % TABS.length].id);
  };
  return (
    <section id="tools" className="section" aria-labelledby="tools-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Free fitness tools</p></Reveal>
          <Reveal delay={0.05}><h2 id="tools-title" className="section-title">Know your <span className="hl">numbers</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">Calculate your BMI, daily calories and macros, then generate a weekly workout plan. No sign-up, nothing is stored.</p></Reveal>
        </div>
        <Reveal>
          <div className="panel">
            <div className="tabs" role="tablist" aria-label="Fitness tools" onKeyDown={onKey}>
              {TABS.map((t) => (
                <button key={t.id} id={"tab-" + t.id} role="tab" type="button" aria-selected={tab === t.id} aria-controls={"panel-" + t.id} tabIndex={tab === t.id ? 0 : -1} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
                  <i className={"bi " + t.icon} aria-hidden="true" /> {t.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" id={"panel-" + tab} aria-labelledby={"tab-" + tab}>
              {tab === "bmi" && <BmiTool />}
              {tab === "calories" && <CalorieTool />}
              {tab === "plan" && <PlanTool />}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
