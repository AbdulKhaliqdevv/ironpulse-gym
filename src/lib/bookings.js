/* Class booking rules. Pure functions, no browser APIs, so they are easy to test. */

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** JS getDay() is Sunday=0. Our schedule starts on Monday. */
export const todayIndex = (date = new Date()) => (date.getDay() + 6) % 7;

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function spotsLeft(cls, bookings) {
  const mine = bookings.filter((b) => b.classId === cls.id).length;
  return Math.max(0, cls.capacity - cls.taken - mine);
}

export function isBooked(cls, bookings) {
  return bookings.some((b) => b.classId === cls.id);
}

/** Same day and same start time as an existing booking. */
export function findConflict(cls, bookings) {
  return bookings.find((b) => b.day === cls.day && b.time === cls.time && b.classId !== cls.id) || null;
}

export function canBook(cls, bookings) {
  if (isBooked(cls, bookings)) return { ok: false, reason: "You already booked this class." };
  if (spotsLeft(cls, bookings) === 0) return { ok: false, reason: "This class is full." };
  const clash = findConflict(cls, bookings);
  if (clash) return { ok: false, reason: `You already have ${clash.name} at ${formatTime(clash.time)} on ${DAYS[clash.day]}.` };
  return { ok: true };
}

export function addBooking(bookings, cls, member) {
  const check = canBook(cls, bookings);
  if (!check.ok) return { bookings, error: check.reason };
  const booking = {
    id: `${cls.id}-${Date.now()}`,
    classId: cls.id,
    name: cls.name,
    day: cls.day,
    time: cls.time,
    memberName: member.name,
    memberEmail: member.email,
    createdAt: Date.now(),
  };
  return { bookings: [...bookings, booking].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time)), booking };
}

export function removeBooking(bookings, bookingId) {
  return bookings.filter((b) => b.id !== bookingId);
}

/** Phone field: digits only with an optional leading "+", at most 16 characters (used while typing and pasting). */
export const cleanPhone = (v) => (v || "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "").slice(0, 16);

/** Rules for the name, email and phone fields. The phone is optional unless { requirePhone: true } (join and contact forms). */
export function validateMember({ name, email, phone }, { requirePhone = false } = {}) {
  const errors = {};
  const tel = (phone || "").trim();
  if (!tel) {
    if (requirePhone) errors.phone = "Please enter your phone number.";
  } else if (!/^\+?\d{7,15}$/.test(tel)) {
    errors.phone = "Use 7 to 15 digits, for example +923046667911.";
  }
  if (!name || name.trim().length < 2 || !/\p{L}/u.test(name)) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((email || "").trim())) errors.email = "Please enter a valid email.";
  return errors;
}
