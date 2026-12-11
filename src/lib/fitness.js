/* Pure fitness maths: BMI, BMR (Mifflin-St Jeor), TDEE, calorie target and macros. */

export const lbToKg = (lb) => lb * 0.45359237;
export const ftInToCm = (ft, inch) => (ft * 12 + inch) * 2.54;

export function bmi(weightKg, heightCm) {
  const m = heightCm / 100;
  return Number((weightKg / (m * m)).toFixed(1));
}

export function bmiCategory(value) {
  if (value < 18.5) return { id: "under", label: "Underweight" };
  if (value < 25) return { id: "normal", label: "Healthy weight" };
  if (value < 30) return { id: "over", label: "Overweight" };
  return { id: "obese", label: "Obese" };
}

/** Weight range (kg) that gives a BMI between 18.5 and 24.9 for this height. */
export function healthyWeightRange(heightCm) {
  const m = heightCm / 100;
  return {
    min: Math.round(18.5 * m * m * 10) / 10,
    max: Math.round(24.9 * m * m * 10) / 10,
  };
}

export function bmr({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(base + (sex === "male" ? 5 : -161));
}

export const ACTIVITY = {
  sedentary: { factor: 1.2, label: "Sedentary (desk job, little exercise)" },
  light: { factor: 1.375, label: "Light (1 to 3 workouts a week)" },
  moderate: { factor: 1.55, label: "Moderate (3 to 5 workouts a week)" },
  active: { factor: 1.725, label: "Very active (6 to 7 workouts a week)" },
  athlete: { factor: 1.9, label: "Athlete (hard training twice a day)" },
};

export function tdee(bmrValue, activity) {
  return Math.round(bmrValue * ACTIVITY[activity].factor);
}

export const GOALS = {
  lose: { adjust: -500, label: "Lose fat" },
  maintain: { adjust: 0, label: "Maintain weight" },
  gain: { adjust: 300, label: "Build muscle" },
};

/** Daily calories for a goal. Never below 1200 so the tool cannot suggest a crash diet. */
export function calorieTarget(tdeeValue, goal) {
  return Math.max(1200, tdeeValue + GOALS[goal].adjust);
}

export function macros({ calories, weightKg, goal }) {
  const perKg = goal === "lose" ? 2.2 : goal === "gain" ? 2.0 : 1.8;
  const protein = Math.round(weightKg * perKg);
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  return { protein, fat, carbs };
}

/** Validates raw form values (strings) and returns numbers in metric units. */
export function readBody({ unit, weight, height, feet, inches, age }, needAge = false) {
  const errors = {};
  const w = parseFloat(weight);
  let h;
  if (unit === "imperial") h = ftInToCm(parseFloat(feet) || 0, parseFloat(inches) || 0);
  else h = parseFloat(height);
  const weightKg = unit === "imperial" ? lbToKg(w) : w;
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 300) errors.weight = unit === "imperial" ? "Enter a weight between 66 and 660 lb." : "Enter a weight between 30 and 300 kg.";
  if (!Number.isFinite(h) || h < 120 || h > 230) errors.height = "Enter a realistic height.";
  let a;
  if (needAge) {
    a = parseInt(age, 10);
    if (!Number.isFinite(a) || a < 14 || a > 90) errors.age = "Enter an age between 14 and 90.";
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, weightKg, heightCm: h, age: a };
}
