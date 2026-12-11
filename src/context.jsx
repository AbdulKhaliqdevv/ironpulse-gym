import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addBooking, removeBooking } from "./lib/bookings";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const STORE_KEY = "ironpulse:v1";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && Array.isArray(saved.bookings)) return saved;
  } catch {
    /* ignore corrupt storage */
  }
  return { bookings: [], member: { name: "", email: "" } };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);
  const [scheduleProgram, setScheduleProgram] = useState("all");
  const [joinPlan, setJoinPlan] = useState(null); // plan id while the join dialog is open
  const [bookingsOpen, setBookingsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* private mode: bookings just will not persist */
    }
  }, [state]);

  const toast = useCallback((message, type = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  /** Returns an error message, or null when the booking was saved. */
  const book = useCallback((cls, member) => {
    const res = addBooking(stateRef.current.bookings, cls, member);
    if (res.error) return res.error;
    setState({ bookings: res.bookings, member });
    return null;
  }, []);
  const cancel = useCallback((id) => setState((s) => ({ ...s, bookings: removeBooking(s.bookings, id) })), []);

  const value = useMemo(
    () => ({ bookings: state.bookings, member: state.member, book, cancel, toast, toasts, scheduleProgram, setScheduleProgram, joinPlan, setJoinPlan, bookingsOpen, setBookingsOpen }),
    [state, book, cancel, toast, toasts, scheduleProgram, joinPlan, bookingsOpen]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
