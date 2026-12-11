import { useState } from "react";
import { Reveal } from "./Effects";
import Captcha, { useCaptcha } from "./Captcha";
import { CONTACT } from "../config";
import { useWebForm } from "../hooks/useWebForm";
import { cleanPhone, validateMember } from "../lib/bookings";

const HOURS = [["Monday to Friday", "5:00 AM to 11:00 PM"], ["Saturday", "6:00 AM to 10:00 PM"], ["Sunday", "7:00 AM to 9:00 PM"]];

const only = (all, keys) => Object.fromEntries(Object.entries(all).filter(([k]) => keys[k]));
const check = (f) => {
  const errs = validateMember(f, { requirePhone: true });
  if (!f.message.trim()) errs.message = "Please tell us a little about your goals.";
  return errs;
};

export default function Contact() {
  const { status, message, send, reset } = useWebForm();
  const [f, setF] = useState({ name: "", email: "", phone: "", interest: "Free trial session", message: "", bot: false });
  const [touched, setTouched] = useState({});
  const captcha = useCaptcha();
  const problems = check(f);
  const errors = only(problems, touched);
  const ready = !Object.keys(problems).length && captcha.ok;

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(problems).length || f.bot) return;
    if (!captcha.verify()) return;
    const ok = await send({ name: f.name.trim(), email: f.email.trim(), phone: f.phone, interest: f.interest, message: f.message.trim() });
    if (ok) {
      setF({ name: "", email: "", phone: "", interest: "Free trial session", message: "", bot: false });
      setTouched({});
      captcha.refresh();
    }
  };
  const set = (k) => (e) => { setF({ ...f, [k]: k === "phone" ? cleanPhone(e.target.value) : e.target.value }); if (status !== "idle") reset(); };

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Get started</p></Reveal>
          <Reveal delay={0.05}><h2 id="contact-title" className="section-title">Book your <span className="hl">free trial</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">Tell us your goal and we will set up a free session with a coach.</p></Reveal>
        </div>
        <div className="contact__grid">
          <Reveal className="contact__info">
            <h3>Visit or call us</h3>
            <ul className="info">
              <li><i className="bi bi-telephone" aria-hidden="true" /><a href={"tel:" + CONTACT.phone.replace(/\s/g, "")}>{CONTACT.phone}</a></li>
              <li><i className="bi bi-whatsapp" aria-hidden="true" /><a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></li>
              <li><i className="bi bi-envelope" aria-hidden="true" /><a href={"mailto:" + CONTACT.email}>{CONTACT.email}</a></li>
            </ul>
            <h3>Opening hours</h3>
            <dl className="hours">
              {HOURS.map(([d, h]) => (<div key={d}><dt>{d}</dt><dd>{h}</dd></div>))}
            </dl>
          </Reveal>
          <Reveal delay={0.12}>
            <form className="form form--card" onSubmit={submit} onBlur={(e) => e.target.name && setTouched((t) => ({ ...t, [e.target.name]: true }))} noValidate>
              <input type="checkbox" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" checked={f.bot} onChange={(e) => setF({ ...f, bot: e.target.checked })} />
              <div className="grid2">
                <label className="field"><span>Full name</span>
                  <input name="name" type="text" value={f.name} onChange={set("name")} autoComplete="name" maxLength={60} aria-invalid={!!errors.name} />
                  {errors.name && <small className="err">{errors.name}</small>}
                </label>
                <label className="field"><span>Email</span>
                  <input name="email" type="email" value={f.email} onChange={set("email")} autoComplete="email" inputMode="email" maxLength={100} aria-invalid={!!errors.email} />
                  {errors.email && <small className="err">{errors.email}</small>}
                </label>
                <label className="field"><span>Phone</span>
                  <input name="phone" type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" maxLength={16} placeholder="+923001234567" aria-invalid={!!errors.phone} />
                  {errors.phone && <small className="err">{errors.phone}</small>}
                </label>
                <label className="field"><span>I am interested in</span>
                  <select value={f.interest} onChange={set("interest")}>
                    {["Free trial session", "Personal training", "Group classes", "Membership plans", "Something else"].map((o) => (<option key={o}>{o}</option>))}
                  </select>
                </label>
              </div>
              <label className="field"><span>Your goals</span>
                <textarea name="message" rows="4" value={f.message} onChange={set("message")} maxLength={2000} aria-invalid={!!errors.message} />
                {errors.message && <small className="err">{errors.message}</small>}
              </label>
              <Captcha id="contact-captcha" captcha={captcha} />
              {message && <p className={"notice " + (status === "ok" ? "notice--ok" : "notice--warn")} role="alert">{message}</p>}
              <button type="submit" className="btn btn--volt btn--lg" disabled={!ready || status === "sending"}>{status === "sending" ? "Sending..." : "Request free trial"}</button>
              {!ready && <p className="send-hint">Fill all required fields and type the code to enable the button.</p>}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
