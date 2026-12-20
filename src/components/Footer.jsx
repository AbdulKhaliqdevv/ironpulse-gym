import { useEffect, useMemo, useRef, useState } from "react";
import { subscribe } from "../lib/scrollStore";
import { CONTACT } from "../config";
import { useApp } from "../context";

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (<div key={t.id} className={"toast toast--" + t.type}><i className={"bi " + (t.type === "ok" ? "bi-check-circle-fill" : "bi-info-circle-fill")} aria-hidden="true" /> {t.message}</div>))}
    </div>
  );
}


/* WhatsApp chat card (white button + card). "Start Chat" opens wa.me in a new tab; nothing is sent to a server. */
function WhatsAppWidget() {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const closeBtn = useRef(null);
  const time = useMemo(() => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }), [open]);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onClick = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <div className="wa-widget" ref={wrap}>
      {open && (
        <section className="wa-panel" id="wa-panel" role="dialog" aria-labelledby="wa-title">
          <header className="wa-head">
            <span className="wa-avatar">
              <img src="/favicon.svg" alt="" width="46" height="46" />
              <i className="wa-online" aria-hidden="true" />
            </span>
            <div className="wa-who">
              <strong id="wa-title">IronPulse Gym</strong>
              <span>Typically replies within a day</span>
            </div>
            <button type="button" className="wa-close" ref={closeBtn} onClick={() => setOpen(false)} aria-label="Close chat"><i className="bi bi-x-lg" aria-hidden="true" /></button>
          </header>
          <div className="wa-body">
            <div className="wa-bubble">
              <b>IronPulse Gym</b>
              <p>Hi there &#128075;<br />How can I help you?</p>
              <time>{time}</time>
            </div>
          </div>
          <div className="wa-foot">
            <a className="wa-start" href={CONTACT.whatsapp + "?text=Hello%20IronPulse%2C%20I%20would%20like%20to%20know%20more%20about%20membership."} target="_blank" rel="noopener noreferrer"><i className="bi bi-whatsapp" aria-hidden="true" /> Start Chat</a>
          </div>
        </section>
      )}
      <button type="button" className="wa-toggle" aria-expanded={open} aria-controls="wa-panel" aria-label={open ? "Close WhatsApp chat" : "Chat with us on WhatsApp"} onClick={() => setOpen((o) => !o)}>
        <i className="bi bi-whatsapp" aria-hidden="true" />
      </button>
    </div>
  );
}

export function FloatingActions() {
  const [show, setShow] = useState(false);
  useEffect(() => subscribe((y) => setShow(y > 700)), []);
  return (
    <>
      <WhatsAppWidget />
      <button type="button" className={"fab fab--top" + (show ? " show" : "")} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" tabIndex={show ? 0 : -1}><i className="bi bi-arrow-up" aria-hidden="true" /></button>
    </>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="brand brand--static">IRON<b>PULSE</b></p>
          <p className="muted small">Strength, conditioning and recovery under one roof. Open every day from 5 AM to 11 PM.</p>
          <div className="social">
            <a href="https://www.instagram.com/abdulkhaliq.dev" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="bi bi-instagram" aria-hidden="true" /></a>
            <a href="https://www.facebook.com/abdulkhaliq.dev" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="bi bi-facebook" aria-hidden="true" /></a>
            <a href="https://www.linkedin.com/in/abdulkhaliq-dev" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i className="bi bi-linkedin" aria-hidden="true" /></a>
            <a href="https://x.com/abdulkhaliq_dev" target="_blank" rel="noopener noreferrer" aria-label="X"><i className="bi bi-twitter-x" aria-hidden="true" /></a>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp" aria-hidden="true" /></a>
          </div>
        </div>
        <nav aria-label="Footer">
          <h4>Explore</h4>
          <ul>
            {[["programs", "Programs"], ["schedule", "Schedule"], ["trainers", "Trainers"], ["tools", "Fitness tools"], ["pricing", "Pricing"], ["faq", "FAQ"]].map(([id, l]) => (<li key={id}><a href={"#" + id}>{l}</a></li>))}
          </ul>
        </nav>
        <div>
          <h4>Contact</h4>
          <ul>
            <li><a href={"tel:" + CONTACT.phone.replace(/\s/g, "")}>{CONTACT.phone}</a></li>
            <li><a href={"mailto:" + CONTACT.email}>{CONTACT.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container">
          &copy; {new Date().getFullYear()} IronPulse Gym. All rights reserved. &bull; A project by{" "}
          <a href="https://abdulkhaliq-dev.vercel.app/" target="_blank" rel="noopener noreferrer">Abdulkhaliq.dev</a>        </div>
      </div>
    </footer>
  );
}
