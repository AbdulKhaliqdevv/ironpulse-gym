/** End of the current month at 23:59:59 local time (used for the monthly offer countdown). */
export function endOfMonth(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function timeLeft(now, end) {
  const total = Math.max(0, end.getTime() - now.getTime());
  const s = Math.floor(total / 1000);
  return { total, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export const formatMoney = (n) => "Rs " + Math.round(n).toLocaleString("en-PK");
