import { useEffect, useState } from "react";
import { subscribe } from "../lib/scrollStore";
import { useApp } from "../context";

const LINKS = [
  ["about", "About"],
  ["programs", "Programs"],
  ["schedule", "Schedule"],
  ["trainers", "Trainers"],
  ["tools", "Fitness tools"],
  ["pricing", "Pricing"],
  ["faq", "FAQ"],
];

export default function Navbar({ ready = true }) {
  const { bookings, setBookingsOpen, setJoinPlan } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => subscribe((y) => setScrolled(y > 40)), []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    [...LINKS.map(([id]) => id), "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ready]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const go = () => setOpen(false);

  return (
    <header className={"nav" + (scrolled ? " is-scrolled" : "") + (open ? " is-open" : "")}>
      <div className="nav__progress" aria-hidden="true" />
      <div className="container nav__inner">
        <a className="brand" href="#home" onClick={go} aria-label="IronPulse Gym home">
          <svg className="brand__mark" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#d4ff3a" />
            <rect x="14" y="29" width="36" height="6" rx="2" fill="#0a1100" />
            <g fill="#0a1100"><rect x="8" y="20" width="6" height="24" rx="2" /><rect x="15" y="20" width="6" height="24" rx="2" /><rect x="43" y="20" width="6" height="24" rx="2" /><rect x="50" y="20" width="6" height="24" rx="2" /></g>
          </svg>
          <span>IRON<b>PULSE</b></span>
        </a>

        <nav className="nav__links" aria-label="Main">
          {LINKS.map(([id, label]) => (
            <a key={id} href={"#" + id} className={active === id ? "active" : ""} aria-current={active === id ? "true" : undefined} onClick={go}>{label}</a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="icon-btn" onClick={() => setBookingsOpen(true)} aria-label={`My bookings, ${bookings.length} booked`}>
            <i className="bi bi-calendar2-check" aria-hidden="true" />
            {bookings.length > 0 && <span className="count">{bookings.length}</span>}
          </button>
          <button type="button" className="btn btn--volt btn--sm nav__join" onClick={() => setJoinPlan("pro")}>Join now</button>
          <button type="button" className="icon-btn nav__burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}>
            <i className={"bi " + (open ? "bi-x-lg" : "bi-list")} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="nav__drawer" hidden={!open}>
        {LINKS.map(([id, label]) => (
          <a key={id} href={"#" + id} onClick={go}>{label}</a>
        ))}
        <a href="#contact" onClick={go}>Contact</a>
        <button type="button" className="btn btn--volt" onClick={() => { go(); setJoinPlan("pro"); }}>Join now</button>
      </div>
    </header>
  );
}
