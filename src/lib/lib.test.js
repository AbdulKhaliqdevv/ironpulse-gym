import { describe, expect, it } from "vitest";
import { ACTIVITY, bmi, bmiCategory, bmr, calorieTarget, ftInToCm, healthyWeightRange, lbToKg, macros, readBody, tdee } from "./fitness";
import { LEVELS, PLAN_GOALS, generatePlan, planToText } from "./workoutPlan";
import { addBooking, canBook, cleanPhone, findConflict, formatTime, removeBooking, spotsLeft, todayIndex, validateMember } from "./bookings";
import { endOfMonth, formatMoney, timeLeft } from "./time";
import { SCHEDULE } from "../data/schedule";
import { PROGRAMS } from "../data/programs";
import { TRAINERS } from "../data/trainers";
import { FAQS } from "../data/content";
import { readFileSync } from "node:fs";

describe("fitness maths", () => {
  it("calculates BMI and its category", () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmiCategory(17).id).toBe("under");
    expect(bmiCategory(22.9).id).toBe("normal");
    expect(bmiCategory(27).id).toBe("over");
    expect(bmiCategory(34).id).toBe("obese");
  });
  it("gives the healthy weight range for a height", () => {
    const r = healthyWeightRange(175);
    expect(r.min).toBeCloseTo(56.7, 1);
    expect(r.max).toBeCloseTo(76.3, 1);
  });
  it("converts imperial units", () => {
    expect(lbToKg(154)).toBeCloseTo(69.85, 1);
    expect(ftInToCm(5, 9)).toBeCloseTo(175.26, 1);
  });
  it("computes BMR with Mifflin-St Jeor", () => {
    expect(bmr({ sex: "male", weightKg: 80, heightCm: 180, age: 30 })).toBe(1780);
    expect(bmr({ sex: "female", weightKg: 60, heightCm: 165, age: 28 })).toBe(1330);
  });
  it("scales BMR to TDEE and applies a goal", () => {
    const t = tdee(1780, "moderate");
    expect(t).toBe(Math.round(1780 * ACTIVITY.moderate.factor));
    expect(calorieTarget(t, "lose")).toBe(t - 500);
    expect(calorieTarget(t, "gain")).toBe(t + 300);
    expect(calorieTarget(1300, "lose")).toBe(1200); // floor
  });
  it("splits macros that add up to the calories", () => {
    const m = macros({ calories: 2500, weightKg: 80, goal: "gain" });
    expect(m.protein).toBe(160);
    const total = m.protein * 4 + m.carbs * 4 + m.fat * 9;
    expect(Math.abs(total - 2500)).toBeLessThan(15);
  });
  it("validates body inputs", () => {
    expect(readBody({ unit: "metric", weight: "70", height: "175" }).ok).toBe(true);
    expect(readBody({ unit: "metric", weight: "5", height: "175" }).errors.weight).toBeTruthy();
    expect(readBody({ unit: "metric", weight: "70", height: "20" }).errors.height).toBeTruthy();
    expect(readBody({ unit: "imperial", weight: "154", feet: "5", inches: "9" }).heightCm).toBeCloseTo(175.3, 1);
    expect(readBody({ unit: "metric", weight: "70", height: "175", age: "10" }, true).errors.age).toBeTruthy();
    expect(readBody({ unit: "metric", weight: "abc", height: "175" }).ok).toBe(false);
  });
});

describe("workout plan generator", () => {
  it("is deterministic", () => {
    const o = { goal: "muscle", level: "intermediate", days: 4 };
    expect(generatePlan(o)).toEqual(generatePlan(o));
  });
  it("returns one entry per training day for every option combination", () => {
    for (const goal of Object.keys(PLAN_GOALS))
      for (const level of Object.keys(LEVELS))
        for (const days of [2, 3, 4, 5, 6]) {
          const plan = generatePlan({ goal, level, days });
          expect(plan).toHaveLength(days);
          plan.forEach((d) => {
            expect(d.exercises.length).toBeGreaterThanOrEqual(LEVELS[level].count);
            expect(new Set(d.exercises.map((e) => e.name)).size).toBe(d.exercises.length); // no duplicates
          });
        }
  });
  it("uses heavy sets for strength and more sets for advanced lifters", () => {
    const s = generatePlan({ goal: "strength", level: "beginner", days: 3 })[0];
    expect(s.exercises[0]).toMatchObject({ sets: 5, reps: "3-6" });
    const adv = generatePlan({ goal: "muscle", level: "advanced", days: 3 })[0];
    expect(adv.exercises[0].sets).toBe(5);
  });
  it("rotates exercises when a day type repeats", () => {
    const p = generatePlan({ goal: "muscle", level: "beginner", days: 6 });
    expect(p[0].exercises.map((e) => e.name)).not.toEqual(p[3].exercises.map((e) => e.name));
  });
  it("rejects invalid options and prints text", () => {
    expect(() => generatePlan({ goal: "x", level: "beginner", days: 3 })).toThrow();
    expect(() => generatePlan({ goal: "muscle", level: "beginner", days: 9 })).toThrow();
    const o = { goal: "fat_loss", level: "beginner", days: 3 };
    expect(planToText(generatePlan(o), o)).toContain("Day 1");
  });
});

describe("class booking rules", () => {
  const cls = SCHEDULE[0];
  const member = { name: "Ali", email: "ali@example.com" };
  it("lists spots and reduces them after a booking", () => {
    const before = spotsLeft(cls, []);
    const { bookings } = addBooking([], cls, member);
    expect(spotsLeft(cls, bookings)).toBe(before - 1);
  });
  it("blocks double booking, full classes and time clashes", () => {
    const { bookings } = addBooking([], cls, member);
    expect(canBook(cls, bookings).ok).toBe(false);
    const full = { ...cls, id: "full", taken: cls.capacity };
    expect(canBook(full, []).reason).toMatch(/full/i);
    const clash = { ...cls, id: "other-class" };
    expect(findConflict(clash, bookings)).toBeTruthy();
    expect(addBooking(bookings, clash, member).error).toMatch(/already have .+ at/);
    expect(addBooking(bookings, clash, member).error).not.toMatch(/undefined/);
  });
  it("cancels a booking and keeps bookings sorted by time", () => {
    const a = SCHEDULE.find((c) => c.day === 2 && c.time === "18:00");
    const b = SCHEDULE.find((c) => c.day === 0 && c.time === "06:00");
    let list = addBooking([], a, member).bookings;
    list = addBooking(list, b, member).bookings;
    expect(list.map((x) => x.classId)).toEqual([b.id, a.id]);
    expect(removeBooking(list, list[0].id)).toHaveLength(1);
  });
  it("validates member details", () => {
    expect(validateMember({ name: "A", email: "bad" })).toEqual({ name: expect.any(String), email: expect.any(String) });
    expect(validateMember(member)).toEqual({});
  });
  it("keeps only digits and a leading plus in the phone field", () => {
    expect(cleanPhone("+92 ab-304(66)+x6667911")).toBe("+92304666667911");
    expect(cleanPhone("abc")).toBe("");
    expect(cleanPhone("0".repeat(30))).toHaveLength(16);
  });
  it("checks the phone number: optional by default, required for the join and contact forms", () => {
    expect(validateMember({ ...member, phone: "" })).toEqual({});
    expect(validateMember({ ...member, phone: "" }, { requirePhone: true })).toEqual({ phone: expect.any(String) });
    expect(validateMember({ ...member, phone: "123" })).toEqual({ phone: expect.any(String) });
    expect(validateMember({ ...member, phone: "+923046667911" }, { requirePhone: true })).toEqual({});
  });
  it("needs at least one letter in the name", () => {
    expect(validateMember({ ...member, name: "12345" })).toEqual({ name: expect.any(String) });
    expect(validateMember({ ...member, name: "Ali Khan" })).toEqual({});
  });
  it("formats times and maps JS days to a Monday-first week", () => {
    expect(formatTime("06:00")).toBe("6:00 AM");
    expect(formatTime("12:30")).toBe("12:30 PM");
    expect(formatTime("19:30")).toBe("7:30 PM");
    expect(todayIndex(new Date(2026, 10, 2))).toBe(0); // Monday
    expect(todayIndex(new Date(2026, 10, 8))).toBe(6); // Sunday
  });
});

describe("schedule and content data", () => {
  it("has unique class ids and valid references", () => {
    expect(new Set(SCHEDULE.map((c) => c.id)).size).toBe(SCHEDULE.length);
    const programs = new Set(PROGRAMS.map((p) => p.id));
    const trainers = new Set(TRAINERS.map((t) => t.id));
    SCHEDULE.forEach((c) => {
      expect(programs.has(c.program)).toBe(true);
      expect(trainers.has(c.trainer)).toBe(true);
      expect(c.taken).toBeLessThan(c.capacity);
    });
  });
  it("keeps FAQ JSON-LD in index.html identical to the visible FAQ data", () => {
    const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const faq = ld["@graph"].find((n) => n["@type"] === "FAQPage");
    expect(faq.mainEntity.map((e) => [e.name, e.acceptedAnswer.text])).toEqual(FAQS.map((f) => [f.q, f.a]));
  });
});

describe("time helpers", () => {
  it("counts down to the end of the month", () => {
    const now = new Date(2026, 10, 5, 12, 0, 0);
    const end = endOfMonth(now);
    expect(end.getMonth()).toBe(10);
    expect(end.getDate()).toBe(30);
    const t = timeLeft(now, end);
    expect(t.days).toBe(25);
    expect(timeLeft(end, now).total).toBe(0);
  });
  it("formats money", () => {
    expect(formatMoney(7500)).toBe("Rs 7,500");
  });
});
