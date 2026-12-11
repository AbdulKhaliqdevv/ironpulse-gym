/* Deterministic weekly workout plan generator. Same inputs always give the same plan. */

const POOLS = {
  push: ["Barbell bench press", "Overhead shoulder press", "Incline dumbbell press", "Cable chest fly", "Lateral raises", "Triceps rope pushdown", "Push-ups", "Dips"],
  pull: ["Deadlift", "Pull-ups or lat pulldown", "Barbell row", "Seated cable row", "Face pulls", "Dumbbell curls", "Hammer curls", "Rear delt fly"],
  legs: ["Back squat", "Romanian deadlift", "Leg press", "Walking lunges", "Leg curl", "Leg extension", "Standing calf raises", "Hip thrust"],
  core: ["Plank", "Hanging knee raises", "Cable crunch", "Russian twists", "Dead bug"],
  upper: ["Barbell bench press", "Barbell row", "Overhead shoulder press", "Pull-ups or lat pulldown", "Incline dumbbell press", "Seated cable row", "Lateral raises", "Dumbbell curls", "Triceps rope pushdown"],
  lower: ["Back squat", "Romanian deadlift", "Leg press", "Walking lunges", "Leg curl", "Hip thrust", "Standing calf raises", "Cable crunch"],
  full: ["Back squat", "Barbell bench press", "Barbell row", "Overhead shoulder press", "Romanian deadlift", "Walking lunges", "Pull-ups or lat pulldown", "Plank"],
};

const FOCUS_LABEL = { push: "Push (chest, shoulders, triceps)", pull: "Pull (back, biceps)", legs: "Legs and glutes", upper: "Upper body", lower: "Lower body", full: "Full body" };

const SPLITS = {
  2: ["full", "full"],
  3: ["push", "pull", "legs"],
  4: ["upper", "lower", "upper", "lower"],
  5: ["push", "pull", "legs", "upper", "lower"],
  6: ["push", "pull", "legs", "push", "pull", "legs"],
};

export const PLAN_GOALS = {
  fat_loss: { label: "Fat loss", sets: 3, reps: "12-15", rest: "45 s", finisher: "HIIT finisher: 8 rounds of 20 s sprint / 40 s walk" },
  muscle: { label: "Muscle gain", sets: 4, reps: "8-12", rest: "75 s", finisher: "10 minutes easy incline walk to cool down" },
  strength: { label: "Strength", sets: 5, reps: "3-6", rest: "150 s", finisher: "Foam roll and 5 minutes of mobility work" },
  endurance: { label: "Endurance", sets: 3, reps: "15-20", rest: "30 s", finisher: "Steady cardio: 20 minutes at a talking pace" },
};

export const LEVELS = {
  beginner: { label: "Beginner", count: 4, extraSets: 0 },
  intermediate: { label: "Intermediate", count: 5, extraSets: 0 },
  advanced: { label: "Advanced", count: 6, extraSets: 1 },
};

function pick(pool, count, occurrence) {
  const out = [];
  const start = (occurrence * 2) % pool.length;
  for (let i = 0; out.length < count && i < pool.length * 2; i++) {
    const item = pool[(start + i) % pool.length];
    if (!out.includes(item)) out.push(item);
  }
  return out;
}

export function generatePlan({ goal, level, days }) {
  const g = PLAN_GOALS[goal];
  const l = LEVELS[level];
  const split = SPLITS[days];
  if (!g || !l || !split) throw new Error("Invalid plan options");

  const seen = {};
  return split.map((type, i) => {
    const occurrence = seen[type] ?? 0;
    seen[type] = occurrence + 1;
    const names = pick(POOLS[type], l.count, occurrence);
    // heavy compound lifts first; for strength goal only the first two get the big set scheme
    const exercises = names.map((name, idx) => {
      const heavy = goal === "strength" && idx < 2;
      return {
        name,
        sets: (heavy ? g.sets : goal === "strength" ? 3 : g.sets) + l.extraSets,
        reps: heavy || goal !== "strength" ? g.reps : "8-10",
        rest: heavy || goal !== "strength" ? g.rest : "90 s",
      };
    });
    if (type !== "full" && l.count >= 5) {
      const taken = new Set(names);
      const core = pick(POOLS.core, POOLS.core.length, occurrence).find((n) => !taken.has(n)); // never repeat an exercise
      if (core) exercises.push({ name: core, sets: 3, reps: "30-45 s or 12-15", rest: "45 s" });
    }
    return { label: `Day ${i + 1}`, focus: FOCUS_LABEL[type], exercises, finisher: g.finisher };
  });
}

export function planToText(plan, { goal, level, days }) {
  const head = `IRONPULSE ${days}-day plan | ${PLAN_GOALS[goal].label} | ${LEVELS[level].label}`;
  const body = plan
    .map((d) => `${d.label}: ${d.focus}\n${d.exercises.map((e) => `  - ${e.name}: ${e.sets} x ${e.reps} (rest ${e.rest})`).join("\n")}\n  Finish: ${d.finisher}`)
    .join("\n\n");
  return `${head}\n\n${body}`;
}
