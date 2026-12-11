// Text captcha: stops simple spam bots. It runs in the browser only, so it is not a server-side check.
export const CAPTCHA_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export function makeCaptcha(length = 5, random = Math.random) {
  return Array.from({ length }, () => CAPTCHA_CHARS[Math.floor(random() * CAPTCHA_CHARS.length)]).join("");
}

export function matchesCaptcha(code, input) {
  return Boolean(code) && String(input ?? "").trim().toUpperCase() === code;
}
