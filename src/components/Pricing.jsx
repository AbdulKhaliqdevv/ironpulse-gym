import { useEffect, useState } from "react";
import Captcha, { useCaptcha } from "./Captcha";
import { PLANS, YEARLY_DISCOUNT } from "../data/content";
import { formatMoney } from "../lib/time";
import { Reveal, Tilt } from "./Effects";
import Modal from "./Modal";
import { useApp } from "../context";
import { useWebForm } from "../hooks/useWebForm";
import { cleanPhone, validateMember } from "../lib/bookings";

export default function Pricing() {
  const { setJoinPlan } = useApp();
  const [yearly, setYearly] = useState(false);
  const price = (p) => (yearly ? p.monthly * (1 - YEARLY_DISCOUNT) : p.monthly);

  return (
    <section id="pricing" className="section section--alt" aria-labelledby="pricing-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Membership</p></Reveal>
          <Reveal delay={0.05}><h2 id="pricing-title" className="section-title">Simple, honest <span className="hl">pricing</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">No joining fee. Cancel or pause any time with 30 days notice.</p></Reveal>
        </div>

        <div className="billing">
          <span className={yearly ? "" : "on"}>Monthly</span>
          <button type="button" role="switch" aria-checked={yearly} aria-label="Bill yearly and save 20 percent" className={"switch" + (yearly ? " on" : "")} onClick={() => setYearly(!yearly)}><i /></button>
          <span className={yearly ? "on" : ""}>Yearly <em>save 20%</em></span>
        </div>

        <div className="plans">
          {PLANS.map((p, i) => (
            <Reveal key={p.id} delay={0.08 * i}>
              <Tilt className={"plan-card" + (p.popular ? " is-popular" : "")} max={5}>
                {p.popular && <span className="ribbon">Most popular</span>}
                <h3>{p.name}</h3>
                <p className="muted small">{p.blurb}</p>
                <p className="price"><strong>{formatMoney(price(p))}</strong><span>/ month</span></p>
                <p className="muted small price-note">{yearly ? `Billed ${formatMoney(price(p) * 12)} per year` : "Billed monthly"}</p>
                <ul className="ticks">
                  {p.features.map((f) => (<li key={f}><i className="bi bi-check2-circle" aria-hidden="true" /> {f}</li>))}
                </ul>
                <button type="button" className={"btn btn--lg " + (p.popular ? "btn--volt" : "btn--ghost")} onClick={() => setJoinPlan(p.id + (yearly ? ":yearly" : ""))}>Join {p.name}</button>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const only = (all, keys) => Object.fromEntries(Object.entries(all).filter(([k]) => keys[k]));

export function JoinDialog() {
  const { joinPlan, setJoinPlan, toast } = useApp();
  const open = !!joinPlan;
  const [planId, billing] = (joinPlan || "pro").split(":");
  const { status, message, send, reset } = useWebForm();
  const [f, setF] = useState({ name: "", email: "", phone: "", plan: planId, billing: billing || "monthly", bot: false });
  const [touched, setTouched] = useState({});
  const captcha = useCaptcha();
  const problems = validateMember(f, { requirePhone: true });
  const errors = only(problems, touched);
  const ready = !Object.keys(problems).length && captcha.ok;
  const newCode = captcha.refresh;

  useEffect(() => {
    if (open) {
      newCode();
      setF((s) => ({ ...s, plan: planId, billing: billing || "monthly" }));
      setTouched({});
      reset();
    }
  }, [open, planId, billing, reset, newCode]);

  const close = () => setJoinPlan(null);
  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true });
    if (Object.keys(problems).length || f.bot) return;
    if (!captcha.verify()) return;
    const plan = PLANS.find((p) => p.id === f.plan);
    const ok = await send({
      name: f.name.trim(),
      email: f.email.trim(),
      phone: f.phone,
      plan: `${plan.name} (${f.billing})`,
    });
    if (ok) {
      toast("Request sent. We will contact you shortly.");
      close();
    }
  };

  return (
    <Modal open={open} onClose={close} title="Join IronPulse">
      <form onSubmit={submit} onBlur={(e) => e.target.name && setTouched((t) => ({ ...t, [e.target.name]: true }))} noValidate className="form">
        <input type="checkbox" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" checked={f.bot} onChange={(e) => setF({ ...f, bot: e.target.checked })} />
        <label className="field"><span>Full name</span>
          <input data-autofocus name="name" type="text" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" maxLength={60} aria-invalid={!!errors.name} />
          {errors.name && <small className="err">{errors.name}</small>}
        </label>
        <label className="field"><span>Email</span>
          <input name="email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" inputMode="email" maxLength={100} aria-invalid={!!errors.email} />
          {errors.email && <small className="err">{errors.email}</small>}
        </label>
        <label className="field"><span>Phone</span>
          <input name="phone" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: cleanPhone(e.target.value) })} autoComplete="tel" inputMode="tel" maxLength={16} placeholder="+923001234567" aria-invalid={!!errors.phone} />
          {errors.phone && <small className="err">{errors.phone}</small>}
        </label>
        <div className="grid2">
          <label className="field"><span>Plan</span>
            <select value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })}>{PLANS.map((p) => (<option key={p.id} value={p.id}>{p.name} ({formatMoney(p.monthly)}/mo)</option>))}</select>
          </label>
          <label className="field"><span>Billing</span>
            <select value={f.billing} onChange={(e) => setF({ ...f, billing: e.target.value })}><option value="monthly">Monthly</option><option value="yearly">Yearly (save 20%)</option></select>
          </label>
        </div>
        <Captcha id="join-captcha" captcha={captcha} />
        {message && <p className={"notice " + (status === "ok" ? "notice--ok" : "notice--warn")} role="alert">{message}</p>}
        <button type="submit" className="btn btn--volt btn--lg" disabled={!ready || status === "sending"}>{status === "sending" ? "Sending..." : "Send membership request"}</button>
        {!ready && <p className="send-hint">Fill all required fields and type the code to enable the button.</p>}
      </form>
    </Modal>
  );
}
