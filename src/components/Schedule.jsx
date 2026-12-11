import { useEffect, useMemo, useState } from "react";
import { DAYS, DAYS_LONG, canBook, formatTime, isBooked, spotsLeft, todayIndex, validateMember } from "../lib/bookings";
import { SCHEDULE } from "../data/schedule";
import { PROGRAMS } from "../data/programs";
import { TRAINERS } from "../data/trainers";
import { Reveal } from "./Effects";
import Modal from "./Modal";
import { useApp } from "../context";

const programName = (id) => PROGRAMS.find((p) => p.id === id)?.name ?? id;
const trainerName = (id) => TRAINERS.find((t) => t.id === id)?.name ?? id;

function BookDialog({ cls, onClose }) {
  const { member, book, toast } = useApp();
  const [form, setForm] = useState({ name: member.name, email: member.email });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const { bookings } = useApp();

  useEffect(() => {
    setForm({ name: member.name, email: member.email });
    setErrors({});
    setServerError("");
  }, [cls, member.name, member.email]);

  if (!cls) return null;
  const submit = (e) => {
    e.preventDefault();
    const errs = validateMember(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const err = book(cls, { name: form.name.trim(), email: form.email.trim() });
    if (err) return setServerError(err);
    toast(`Booked: ${programName(cls.program)}, ${DAYS_LONG[cls.day]} at ${formatTime(cls.time)}`);
    onClose();
  };
  const check = canBook(cls, bookings);

  return (
    <form onSubmit={submit} noValidate className="form">
      <p className="muted">
        {DAYS_LONG[cls.day]} at <b>{formatTime(cls.time)}</b> &bull; {cls.duration} min &bull; with {trainerName(cls.trainer)}
      </p>
      {!check.ok && <p className="notice notice--warn" role="alert">{check.reason}</p>}
      <label className="field">
        <span>Full name</span>
        <input data-autofocus type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" maxLength={60} aria-invalid={!!errors.name} aria-describedby={errors.name ? "bn-err" : undefined} />
        {errors.name && <small id="bn-err" className="err">{errors.name}</small>}
      </label>
      <label className="field">
        <span>Email</span>
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" inputMode="email" maxLength={100} aria-invalid={!!errors.email} aria-describedby={errors.email ? "be-err" : undefined} />
        {errors.email && <small id="be-err" className="err">{errors.email}</small>}
      </label>
      {serverError && <p className="notice notice--warn" role="alert">{serverError}</p>}
      <button type="submit" className="btn btn--volt btn--lg" disabled={!check.ok}>Confirm booking</button>
      <p className="muted small">Your booking is saved in this browser. You can cancel it any time from My bookings.</p>
    </form>
  );
}

export default function Schedule() {
  const { bookings, scheduleProgram, setScheduleProgram } = useApp();
  const [day, setDay] = useState(todayIndex());
  const [target, setTarget] = useState(null);

  const list = useMemo(
    () => SCHEDULE.filter((c) => c.day === day && (scheduleProgram === "all" || c.program === scheduleProgram)).sort((a, b) => a.time.localeCompare(b.time)),
    [day, scheduleProgram]
  );

  return (
    <section id="schedule" className="section" aria-labelledby="schedule-title">
      <div className="container">
        <div className="section-head">
          <Reveal><p className="eyebrow">Class timetable</p></Reveal>
          <Reveal delay={0.05}><h2 id="schedule-title" className="section-title">Book your <span className="hl">next session</span></h2></Reveal>
          <Reveal delay={0.1}><p className="muted">Pick a day, choose a class and reserve your spot in seconds. No sign-up needed.</p></Reveal>
        </div>

        <div className="schedule__bar">
          <div className="days" role="group" aria-label="Choose a day">
            {DAYS.map((d, i) => {
              const hasBooking = bookings.some((b) => b.day === i);
              return (
                <button key={d} type="button" className={"day" + (day === i ? " on" : "")} aria-pressed={day === i} onClick={() => setDay(i)}>
                  {/* the name is built from the visible text ("Mon" + "day"), so it always contains what is printed on the button */}
                  {d}<span className="sr-only">{DAYS_LONG[i].slice(d.length)}{hasBooking ? ", you have a booking" : ""}</span>
                  {hasBooking && <i className="dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <label className="select">
            <span className="sr-only">Filter by program</span>
            <select value={scheduleProgram} onChange={(e) => setScheduleProgram(e.target.value)}>
              <option value="all">All programs</option>
              {PROGRAMS.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
            </select>
          </label>
        </div>

        <ul className="classes" aria-live="polite">
          {list.length === 0 && <li className="empty">No classes match this filter on {DAYS_LONG[day]}. Try another day or program.</li>}
          {list.map((c) => {
            const left = spotsLeft(c, bookings);
            const booked = isBooked(c, bookings);
            const pct = Math.round(((c.capacity - left) / c.capacity) * 100);
            return (
              <li key={c.id} className={"class" + (booked ? " is-booked" : "")}>
                <div className="class__time"><strong>{formatTime(c.time)}</strong><span>{c.duration} min</span></div>
                <div className="class__info">
                  <h3>{programName(c.program)}</h3>
                  <p>with {trainerName(c.trainer)}</p>
                </div>
                <div className="class__spots">
                  <span className={left <= 3 ? "low" : ""}>{left === 0 ? "Full" : `${left} spots left`}</span>
                  <div className="bar" aria-hidden="true"><i style={{ width: pct + "%" }} /></div>
                </div>
                {booked ? (
                  <span className="booked-tag"><i className="bi bi-check-circle-fill" aria-hidden="true" /> Booked</span>
                ) : (
                  <button type="button" className="btn btn--volt btn--sm" disabled={left === 0} onClick={() => setTarget(c)}>{left === 0 ? "Full" : "Book"}</button>
                )}
              </li>
            );
          })}
        </ul>

        <Modal open={!!target} onClose={() => setTarget(null)} title={target ? `Book ${programName(target.program)}` : ""}>
          <BookDialog cls={target} onClose={() => setTarget(null)} />
        </Modal>
      </div>
    </section>
  );
}

export function BookingsDialog() {
  const { bookings, cancel, bookingsOpen, setBookingsOpen, toast } = useApp();
  return (
    <Modal open={bookingsOpen} onClose={() => setBookingsOpen(false)} title="My bookings">
      {bookings.length === 0 ? (
        <p className="muted">You have no bookings yet. Pick a class from the schedule to reserve your spot.</p>
      ) : (
        <ul className="mybookings">
          {bookings.map((b) => (
            <li key={b.id}>
              <div>
                <strong>{b.name}</strong>
                <span>{DAYS_LONG[b.day]} at {formatTime(b.time)}</span>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { cancel(b.id); toast("Booking cancelled", "info"); }}>Cancel</button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn--volt" onClick={() => setBookingsOpen(false)}>Done</button>
    </Modal>
  );
}
