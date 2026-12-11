import { describe, expect, it } from "vitest";
import { CAPTCHA_CHARS, makeCaptcha, matchesCaptcha } from "./captcha.js";
import { validateMember } from "./bookings.js";

describe("member phone", () => {
  const base = { name: "Ali", email: "ali@example.com" };
  it("phone is optional but must be a number", () => {
    expect(validateMember(base).phone).toBeUndefined();
    expect(validateMember({ ...base, phone: "+923046667911" }).phone).toBeUndefined();
    expect(validateMember({ ...base, phone: "abc" }).phone).toBeDefined();
    expect(validateMember({ ...base, phone: "123" }).phone).toBeDefined();
  });
});

describe("captcha", () => {
  it("captcha code has 5 unambiguous characters", () => {
    for (let i = 0; i < 200; i++) {
      const code = makeCaptcha();
      expect(code).toHaveLength(5);
      expect([...code].every((c) => CAPTCHA_CHARS.includes(c))).toBe(true);
    }
    expect(CAPTCHA_CHARS).not.toMatch(/[01OIL]/);
  });

  it("captcha accepts only the right text, any case", () => {
    expect(matchesCaptcha("AB3CD", " ab3cd ")).toBe(true);
    expect(matchesCaptcha("AB3CD", "AB3CE")).toBe(false);
    expect(matchesCaptcha("AB3CD", "")).toBe(false);
    expect(matchesCaptcha("", "")).toBe(false);
  });
});
