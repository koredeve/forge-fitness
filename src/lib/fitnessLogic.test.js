import test from "node:test";
import assert from "node:assert/strict";
import { EXDB, WORKOUTS, SKILLS } from "../data/db.js";
import {
  getMuscleMapForExercise,
  parseDurationSeconds,
  buildWorkoutSteps,
  calculateFuelTargets,
  computeStreak,
  computeSkillsMastery,
  filterExercises,
  parseRichInline
} from "./fitnessLogic.js";

test("getMuscleMapForExercise returns accurate muscles for every exercise in EXDB without pushup fallback", () => {
  for (const ex of EXDB) {
    const map = getMuscleMapForExercise(ex, EXDB);
    assert.ok(Array.isArray(map.primary) && map.primary.length > 0, `Missing primary for ${ex.id}`);
    assert.ok(Array.isArray(map.secondary) && map.secondary.length > 0, `Missing secondary for ${ex.id}`);
  }
  const nordic = getMuscleMapForExercise("nordic", EXDB);
  assert.ok(nordic.primary.some((m) => /hamstring/i.test(m)));
  const dead = getMuscleMapForExercise("dead", EXDB);
  assert.ok(dead.primary.some((m) => /hamstring|glute|erector/i.test(m)));
});

test("parseDurationSeconds handles numeric, string, and per-side hold durations", () => {
  assert.deepEqual(parseDurationSeconds(40), { seconds: 40, perSide: false, label: "40s" });
  assert.deepEqual(parseDurationSeconds("12"), { seconds: 12, perSide: false, label: "12s" });
  assert.deepEqual(parseDurationSeconds("30 / side"), { seconds: 30, perSide: true, label: "30s / side" });
  assert.deepEqual(parseDurationSeconds(undefined), { seconds: 0, perSide: false, label: null });
});

test("buildWorkoutSteps handles timed string holds in Core Steel and Street Beast", () => {
  const coreSteel = WORKOUTS.find((w) => w.id === "w5");
  const steps = buildWorkoutSteps(coreSteel, EXDB);
  const sidePlankSteps = steps.filter((s) => s.p === "WORK" && s.exId === "sidep");
  assert.equal(sidePlankSteps.length, 3);
  assert.equal(sidePlankSteps[0].t, 30);
  assert.equal(sidePlankSteps[0].perSide, true);
  assert.equal(sidePlankSteps[0].rep, null);

  const streetBeast = WORKOUTS.find((w) => w.id === "w6");
  const sbSteps = buildWorkoutSteps(streetBeast, EXDB);
  const frontLevSteps = sbSteps.filter((s) => s.p === "WORK" && s.exId === "frontlev");
  assert.equal(frontLevSteps.length, 4);
  assert.equal(frontLevSteps[0].t, 12);
  assert.equal(frontLevSteps[0].rep, null);
});

test("calculateFuelTargets computes sensible targets for kg and lb across goals", () => {
  const recomp = calculateFuelTargets({ weight: 75, unit: "kg", goal: "recomp", sessionsPerWeek: 4 });
  assert.equal(recomp.calories, recomp.maintenanceKcal);
  assert.ok(recomp.proteinMin >= 115 && recomp.proteinMax <= 170);
  assert.ok(recomp.hydrationLiters >= 2.8 && recomp.hydrationLiters <= 3.5);

  const mass = calculateFuelTargets({ weight: 75, unit: "kg", goal: "mass", sessionsPerWeek: 4 });
  assert.equal(mass.calories, recomp.maintenanceKcal + 250);

  const cut = calculateFuelTargets({ weight: 165, unit: "lb", goal: "cut", sessionsPerWeek: 5 });
  assert.ok(cut.calories < cut.maintenanceKcal);
  assert.ok(cut.proteinTarget >= 130);
});

test("computeStreak and computeSkillsMastery calculate accurately", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const logs = [
    { d: "2026-12-10" },
    { d: "2026-12-09" },
    { d: "2026-12-08" },
    { d: "2026-12-06" }
  ];
  assert.equal(computeStreak(logs, now), 3);

  const mastery = computeSkillsMastery({ pullup: [true, true, false, false, false, false, false, false] }, SKILLS);
  assert.equal(mastery.done, 2);
  assert.ok(mastery.total > 50);
  assert.equal(mastery.pct, Math.round((2 / mastery.total) * 100));
});

test("filterExercises searches across name, muscles, cues, and equipment without crashing", () => {
  const nordicMatches = filterExercises(EXDB, "all", "hamstrings");
  assert.ok(nordicMatches.some((e) => e.id === "nordic"));

  const pullBarMatches = filterExercises(EXDB, "calis", "pull-up bar");
  assert.ok(pullBarMatches.some((e) => e.id === "pullup"));

  const emptyMatches = filterExercises(EXDB, "all", "zzzz_not_found");
  assert.equal(emptyMatches.length, 0);
});

test("parseRichInline parses bold and italic without leaving raw asterisks", () => {
  const tokens = parseRichInline("Use **Grease the Groove** and *stay strict* daily.");
  assert.deepEqual(tokens, [
    { type: "text", value: "Use " },
    { type: "bold", value: "Grease the Groove" },
    { type: "text", value: " and " },
    { type: "italic", value: "stay strict" },
    { type: "text", value: " daily." }
  ]);
});
