/* Weekly timetable. Days: 0 = Monday ... 6 = Sunday. `taken` is how many seats other members already hold. */

// [programId, trainerId, duration (min), capacity, display name]
const CLASS_TYPES = {
  strength: ["strength", "marcus", 60, 16, "Strength & Power"],
  bodybuilding: ["bodybuilding", "daniel", 75, 14, "Bodybuilding"],
  hiit: ["hiit", "aisha", 40, 20, "HIIT Blast"],
  pilates: ["pilates", "sara", 50, 12, "Pilates & Core"],
  yoga: ["yoga", "sara", 60, 15, "Yoga Flow"],
  cardio: ["cardio", "aisha", 45, 18, "Cardio Zone"],
};

// day -> [time, classType, seatsAlreadyTaken]
const WEEK = {
  0: [["06:00", "strength", 9], ["07:30", "hiit", 14], ["12:30", "yoga", 6], ["18:00", "bodybuilding", 11], ["19:30", "pilates", 8]],
  1: [["06:00", "cardio", 7], ["07:30", "yoga", 5], ["17:30", "hiit", 17], ["19:00", "strength", 12]],
  2: [["06:00", "strength", 10], ["07:30", "pilates", 9], ["12:30", "cardio", 8], ["18:00", "hiit", 19], ["19:30", "bodybuilding", 10]],
  3: [["06:00", "hiit", 12], ["07:30", "yoga", 8], ["17:30", "strength", 14], ["19:00", "cardio", 10]],
  4: [["06:00", "bodybuilding", 8], ["07:30", "hiit", 15], ["12:30", "pilates", 5], ["18:00", "strength", 15], ["19:30", "yoga", 11]],
  5: [["08:00", "hiit", 16], ["09:30", "strength", 11], ["11:00", "yoga", 9], ["16:00", "cardio", 9]],
  6: [["09:00", "yoga", 7], ["10:30", "pilates", 10], ["17:00", "bodybuilding", 6]],
};

export const SCHEDULE = Object.entries(WEEK).flatMap(([day, slots]) =>
  slots.map(([time, type, taken]) => {
    const [program, trainer, duration, capacity, name] = CLASS_TYPES[type];
    return {
      id: `d${day}-${time.replace(":", "")}-${program}`,
      day: Number(day),
      time,
      name,
      program,
      trainer,
      duration,
      capacity,
      taken,
    };
  })
);
