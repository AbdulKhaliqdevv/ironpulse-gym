import strength from "../assets/prog-strength.webp";
import bodybuilding from "../assets/prog-bodybuilding.webp";
import hiit from "../assets/prog-hiit.webp";
import pilates from "../assets/prog-pilates.webp";
import yoga from "../assets/prog-yoga.webp";
import cardio from "../assets/prog-cardio.webp";

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "strength", label: "Strength" },
  { id: "cardio", label: "Cardio" },
  { id: "mind", label: "Mind & Body" },
];

export const PROGRAMS = [
  {
    id: "strength",
    name: "Strength & Power",
    category: "strength",
    image: strength,
    alt: "Athlete lifting a loaded barbell off the floor",
    level: "All levels",
    minutes: 60,
    kcal: "500-650",
    tagline: "Lift heavy. Get strong. Stay strong.",
    description: "Barbell-focused sessions built around squat, bench, deadlift and overhead press. Coaches teach technique first, then add load week by week.",
    benefits: ["Progressive overload plan", "Technique coaching on every lift", "Spotters on heavy sets", "Track your PRs"],
  },
  {
    id: "bodybuilding",
    name: "Bodybuilding",
    category: "strength",
    image: bodybuilding,
    alt: "Man performing a barbell curl in a dark gym",
    level: "Intermediate",
    minutes: 75,
    kcal: "450-600",
    tagline: "Build size. Shape the physique.",
    description: "High-volume hypertrophy training with body-part splits, tempo work and mind-muscle focus. Perfect when you want visible muscle growth.",
    benefits: ["Split routines by muscle group", "Tempo and time-under-tension work", "Nutrition guidance for growth", "Monthly progress check-ins"],
  },
  {
    id: "hiit",
    name: "HIIT Blast",
    category: "cardio",
    image: hiit,
    alt: "Athlete training with battle ropes",
    level: "All levels",
    minutes: 40,
    kcal: "450-700",
    tagline: "Short, brutal, effective.",
    description: "Interval circuits with battle ropes, sleds, kettlebells and bodyweight moves. Burn fat fast and keep burning for hours after the session.",
    benefits: ["Maximum calories in 40 minutes", "Scalable for every fitness level", "Heart-rate zone tracking", "Great group energy"],
  },
  {
    id: "pilates",
    name: "Pilates & Core",
    category: "mind",
    image: pilates,
    alt: "Women doing a mat Pilates glute exercise",
    level: "All levels",
    minutes: 50,
    kcal: "250-350",
    tagline: "Strong core. Better posture.",
    description: "Mat-based Pilates that strengthens your deep core, glutes and back, improves posture and protects your spine.",
    benefits: ["Posture and balance", "Low-impact on joints", "Core and glute strength", "Small group sizes"],
  },
  {
    id: "yoga",
    name: "Yoga Flow",
    category: "mind",
    image: yoga,
    alt: "Woman doing a core exercise on a mat in a bright studio",
    level: "Beginner friendly",
    minutes: 60,
    kcal: "200-300",
    tagline: "Move, breathe, recover.",
    description: "Dynamic vinyasa flows and calm stretching to improve mobility, lower stress and speed up recovery between hard training days.",
    benefits: ["Mobility and flexibility", "Stress relief and better sleep", "Faster recovery", "Beginner friendly"],
  },
  {
    id: "cardio",
    name: "Cardio Zone",
    category: "cardio",
    image: cardio,
    alt: "Bright cardio floor with bikes and machines",
    level: "All levels",
    minutes: 45,
    kcal: "350-550",
    tagline: "Build the engine.",
    description: "Coached indoor cycling, rowing and treadmill intervals on our modern cardio floor. Build stamina and a healthy heart at your own pace.",
    benefits: ["Heart and lung conditioning", "Bike, rower and treadmill zones", "Personalised heart-rate targets", "Music-driven sessions"],
  },
];
