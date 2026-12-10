/**
 * Pure domain logic for FORGE HIM:
 * - Workout step generation & hold/rep parsing
 * - Exercise muscle activation derivation (all exercises covered)
 * - Fuel & hydration macro calculator
 * - Streak & skill mastery calculations
 * - Rich text tokenizer for Coach Assistant (no raw markdown, no HTML injection)
 */

const CURATED_MUSCLE_MAPS = {
  pushup: { primary: ["Chest (Pectorals)", "Triceps"], secondary: ["Anterior Deltoids", "Core"] },
  diamond: { primary: ["Triceps", "Inner Chest"], secondary: ["Anterior Deltoids", "Core"] },
  pike: { primary: ["Shoulders (Deltoids)", "Triceps"], secondary: ["Upper Chest", "Core"] },
  hspu: { primary: ["Shoulders (Deltoids)", "Triceps"], secondary: ["Upper Traps", "Deep Core"] },
  dip: { primary: ["Lower Pectorals", "Triceps"], secondary: ["Anterior Deltoids", "Scapular Stabilizers"] },
  scap: { primary: ["Lower Traps", "Lats"], secondary: ["Rhomboids", "Forearm Grip"] },
  negpull: { primary: ["Lats", "Biceps"], secondary: ["Mid Back", "Forearm Grip"] },
  pullup: { primary: ["Lats (Latissimus Dorsi)", "Mid Back"], secondary: ["Biceps", "Rear Delts", "Forearm Grip"] },
  chinup: { primary: ["Biceps Brachii", "Lats"], secondary: ["Forearms", "Core"] },
  row: { primary: ["Mid Back", "Rhomboids"], secondary: ["Lats", "Rear Delts", "Biceps"] },
  exppull: { primary: ["Lats", "Upper Back"], secondary: ["Biceps", "Explosive Core", "Grip"] },
  muscleup: { primary: ["Lats & Upper Back", "Chest & Triceps"], secondary: ["Explosive Core", "Forearm Grip", "Shoulders"] },
  squat: { primary: ["Quadriceps", "Glutes"], secondary: ["Hamstrings", "Core"] },
  bulg: { primary: ["Quadriceps", "Gluteus Maximus"], secondary: ["Hip Stabilizers", "Hamstrings"] },
  pistol: { primary: ["Quadriceps", "Glutes"], secondary: ["Ankle Stabilizers", "Hip Flexors", "Core"] },
  calf: { primary: ["Gastrocnemius", "Soleus"], secondary: ["Ankle Stabilizers"] },
  nordic: { primary: ["Hamstrings (Eccentric)"], secondary: ["Glutes", "Calves", "Core"] },
  frontlev: { primary: ["Lats", "Teres Major"], secondary: ["Deep Core", "Rear Delts", "Forearms"] },
  flev: { primary: ["Lats", "Teres Major"], secondary: ["Deep Core", "Rear Delts", "Forearms"] },
  planche: { primary: ["Anterior Deltoids", "Chest"], secondary: ["Biceps Tendon", "Serratus Anterior", "Core"] },
  hstand: { primary: ["Shoulders (Deltoids)", "Upper Traps"], secondary: ["Triceps", "Forearms", "Deep Core"] },
  lsit: { primary: ["Abs (Rectus Abdominis)", "Hip Flexors"], secondary: ["Quadriceps", "Triceps", "Lats"] },
  bench: { primary: ["Pectorals", "Triceps"], secondary: ["Anterior Deltoids", "Upper Back"] },
  squatbb: { primary: ["Quadriceps", "Glutes"], secondary: ["Spinal Erectors", "Core"] },
  ohp: { primary: ["Shoulders (Deltoids)", "Triceps"], secondary: ["Upper Chest", "Core", "Glutes"] },
  dead: { primary: ["Hamstrings", "Glutes", "Spinal Erectors"], secondary: ["Lats", "Traps", "Forearm Grip"] },
  sprint: { primary: ["Glutes", "Hamstrings", "Quads"], secondary: ["Calves", "Core", "Cardiovascular"] },
  burpee: { primary: ["Full Body Conditioning", "Chest & Quads"], secondary: ["Shoulders", "Core", "Cardiovascular"] },
  kb: { primary: ["Glutes", "Hamstrings"], secondary: ["Spinal Erectors", "Core", "Grip"] },
  run: { primary: ["Aerobic Engine", "Calves & Quads"], secondary: ["Glutes", "Core"] },
  rope: { primary: ["Calves", "Cardiovascular"], secondary: ["Forearms", "Shoulders", "Core"] },
  shadow: { primary: ["Shoulders", "Cardiovascular"], secondary: ["Rotational Core", "Calves"] },
  plank: { primary: ["Transverse Abdominis", "Rectus Abdominis"], secondary: ["Glutes", "Shoulders"] },
  sidep: { primary: ["Obliques", "Quadratus Lumborum"], secondary: ["Glute Medius", "Shoulder Stabilizers"] },
  hollow: { primary: ["Deep Core", "Rectus Abdominis"], secondary: ["Hip Flexors", "Quads"] },
  legraise: { primary: ["Lower Abs", "Hip Flexors"], secondary: ["Forearm Grip", "Lats"] },
  rollout: { primary: ["Rectus Abdominis", "Lats"], secondary: ["Serratus Anterior", "Triceps"] },
  wrist: { primary: ["Wrist Flexors & Extensors"], secondary: ["Forearm Connective Tissue"] },
  dloc: { primary: ["Rotator Cuff", "Anterior Deltoid Mobility"], secondary: ["Pectoralis Minor", "Thoracic Spine"] },
  dog: { primary: ["Hamstrings", "Calves"], secondary: ["Lat & Shoulder Line", "Thoracic Spine"] }
};

/**
 * Returns accurate primary and secondary muscle groups for any exercise.
 */
export function getMuscleMapForExercise(exerciseOrId, exdb = []) {
  const id = typeof exerciseOrId === "string" ? exerciseOrId : exerciseOrId?.id;
  if (id && CURATED_MUSCLE_MAPS[id]) {
    return CURATED_MUSCLE_MAPS[id];
  }

  const exObj =
    typeof exerciseOrId === "object" && exerciseOrId !== null
      ? exerciseOrId
      : exdb.find((item) => item.id === id);

  if (exObj?.ms) {
    const parts = exObj.ms
      .split("·")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      return {
        primary: parts.slice(0, 2),
        secondary: parts.length > 2 ? parts.slice(2) : ["Core Stabilizers"]
      };
    }
  }

  return {
    primary: ["Target Muscle Group"],
    secondary: ["Core Stabilizers"]
  };
}

/**
 * Parses duration fields like 40, "12", or "30 / side" into structured hold timing.
 */
export function parseDurationSeconds(sec) {
  if (sec == null || sec === "") {
    return { seconds: 0, perSide: false, label: null };
  }
  if (typeof sec === "number" && Number.isFinite(sec) && sec > 0) {
    return { seconds: Math.round(sec), perSide: false, label: `${Math.round(sec)}s` };
  }
  const str = String(sec).trim();
  const match = str.match(/(\d+)/);
  if (!match) {
    return { seconds: 0, perSide: false, label: null };
  }
  const num = parseInt(match[1], 10);
  const perSide = /side/i.test(str);
  return {
    seconds: num,
    perSide,
    label: perSide ? `${num}s / side` : `${num}s`
  };
}

/**
 * Builds deterministic step queue for WorkoutPlayer.
 */
export function buildWorkoutSteps(workout, exdb = []) {
  if (!workout || !Array.isArray(workout.ex) || workout.ex.length === 0) {
    return [];
  }

  const firstItem = workout.ex[0];
  const firstExObj = exdb.find((item) => item.id === firstItem?.x) || { n: firstItem?.x || "Exercise" };
  const firstHold = parseDurationSeconds(firstItem?.sec);

  const q = [
    {
      p: "prep",
      t: 5,
      x: firstExObj.n,
      exId: firstItem?.x,
      target: firstHold.seconds > 0 ? firstHold.label : `${firstItem?.r || 10} Reps`
    }
  ];

  workout.ex.forEach((e, i) => {
    const exObj = exdb.find((item) => item.id === e.x) || { n: e.x, id: e.x };
    const hold = parseDurationSeconds(e.sec);
    const setsCount = Math.max(1, Number(e.s) || 1);

    for (let s = 1; s <= setsCount; s++) {
      const last = i === workout.ex.length - 1 && s === setsCount;
      q.push({
        p: "WORK",
        t: hold.seconds,
        perSide: hold.perSide,
        holdLabel: hold.label,
        x: exObj.n,
        exId: e.x,
        rep: hold.seconds > 0 ? null : e.r || "10",
        set: s,
        sets: setsCount,
        ci: i,
        cues: exObj.cu || ["Maintain strict tempo", "Brace core tight", "Full range of motion"]
      });

      if (!last) {
        const isMovingToNextEx = s === setsCount;
        const nextEntry = workout.ex[i + (isMovingToNextEx ? 1 : 0)];
        const nextEx = exdb.find((item) => item.id === nextEntry?.x) || { n: "Next Exercise", id: nextEntry?.x || "" };
        q.push({
          p: "REST",
          t: Math.max(5, Number(e.rest) || 45),
          x: isMovingToNextEx ? nextEx.n : exObj.n,
          exId: isMovingToNextEx ? nextEx.id : e.x,
          nextName: nextEx.n,
          set: isMovingToNextEx ? 1 : s + 1,
          sets: isMovingToNextEx ? Math.max(1, Number(workout.ex[i + 1]?.s) || 3) : setsCount,
          ci: i,
          rest: true
        });
      }
    }
  });

  q.push({ p: "DONE" });
  return q;
}

/**
 * Calculates daily calorie, protein, carb, fat, and hydration targets for calisthenics athletes.
 */
export function calculateFuelTargets({ weight, unit = "kg", goal = "recomp", sessionsPerWeek = 4 }) {
  const numericWeight = Number(weight);
  const safeWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : unit === "lb" ? 165 : 75;
  const weightKg = unit === "lb" ? safeWeight * 0.453592 : safeWeight;

  // Activity multiplier tailored to bodyweight strength athletes
  const activityBase = sessionsPerWeek >= 6 ? 35 : sessionsPerWeek >= 4 ? 32 : sessionsPerWeek >= 2 ? 29 : 26;
  const maintenanceKcal = Math.round((weightKg * activityBase) / 10) * 10;

  let goalDelta = 0;
  if (goal === "mass") goalDelta = 250;
  if (goal === "cut") goalDelta = -400;

  const calories = Math.max(1400, maintenanceKcal + goalDelta);
  const proteinMin = Math.round(weightKg * (goal === "cut" ? 1.8 : 1.6));
  const proteinMax = Math.round(weightKg * 2.2);
  const proteinTarget = Math.round((proteinMin + proteinMax) / 2);

  // Fat ~25% of calories, remaining calories to carbs
  const fatGrams = Math.round((calories * 0.25) / 9);
  const carbCalories = Math.max(200, calories - proteinTarget * 4 - fatGrams * 9);
  const carbGrams = Math.round(carbCalories / 4);

  // Hydration: 35 ml/kg + 400ml training allowance
  const hydrationLiters = Number(((weightKg * 35 + (sessionsPerWeek >= 3 ? 400 : 200)) / 1000).toFixed(1));

  return {
    weightKg: Math.round(weightKg * 10) / 10,
    maintenanceKcal,
    calories,
    proteinMin,
    proteinMax,
    proteinTarget,
    carbGrams,
    fatGrams,
    hydrationLiters
  };
}

/**
 * Computes consecutive daily workout streak given logs array [{ d: 'YYYY-MM-DD' }].
 */
export function computeStreak(logs = [], nowDate = new Date()) {
  if (!Array.isArray(logs) || logs.length === 0) return 0;
  const dates = new Set(logs.map((s) => s.d).filter(Boolean));
  let n = 0;
  const d = new Date(nowDate.getTime());
  const toIsoDay = (dt) => dt.toISOString().slice(0, 10);

  if (!dates.has(toIsoDay(d))) {
    d.setDate(d.getDate() - 1);
  }
  while (dates.has(toIsoDay(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/**
 * Computes overall skill mastery percentage across all skill trees.
 */
export function computeSkillsMastery(skillsState = {}, skillsList = []) {
  let done = 0;
  let total = 0;
  skillsList.forEach((s) => {
    total += s.lv.length;
    (skillsState[s.id] || []).slice(0, s.lv.length).forEach((v) => {
      if (v) done++;
    });
  });
  return {
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0
  };
}

/**
 * Filters exercise library safely across name, muscles, description, equipment, and cues.
 */
export function filterExercises(exdb = [], selectedCat = "all", query = "") {
  const q = (query || "").toLowerCase().trim();
  return exdb.filter((e) => {
    const matchesCat = selectedCat === "all" || e.cat === selectedCat;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = [
      e.n,
      e.ms,
      e.d,
      e.eq,
      ...(Array.isArray(e.cu) ? e.cu : [])
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * Tokenizes inline markdown (**bold** and *italic*) into safe structured segments.
 */
export function parseRichInline(line) {
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: line.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push({ type: "bold", value: raw.slice(2, -2) });
    } else if (raw.startsWith("*") && raw.endsWith("*")) {
      tokens.push({ type: "italic", value: raw.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "text", value: line.slice(lastIndex) });
  }
  return tokens;
}
