"use client";
import React, { useState } from "react";
import { calculateFuelTargets } from "@/lib/fitnessLogic";

const GOALS = [
  { id: "cut", shortLabel: "Cut", label: "Cut (−400 kcal)" },
  { id: "recomp", shortLabel: "Recomp", label: "Recomp (Maintain)" },
  { id: "mass", shortLabel: "Lean Mass", label: "Lean Mass (+250 kcal)" }
];

const FREQUENCY = [
  { id: 3, label: "2–3 days / wk" },
  { id: 4, label: "4–5 days / wk" },
  { id: 6, label: "6+ days / wk" }
];

export default function Fuel() {
  const [weight, setWeight] = useState("78");
  const [unit, setUnit] = useState("kg");
  const [goal, setGoal] = useState("recomp");
  const [sessionsPerWeek, setSessionsPerWeek] = useState(4);

  const targets = calculateFuelTargets({
    weight: parseFloat(weight),
    unit,
    goal,
    sessionsPerWeek
  });

  const handleUnitSwitch = (nextUnit) => {
    if (nextUnit === unit) return;
    const num = parseFloat(weight);
    if (Number.isFinite(num) && num > 0) {
      const converted = nextUnit === "lb" ? Math.round(num * 2.20462) : Math.round(num * 0.453592);
      setWeight(String(converted));
    }
    setUnit(nextUnit);
  };

  return (
    <div className="vw active" id="v-fuel">
      {/* Banner */}
      <section
        style={{
          position: "relative",
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid var(--ln)",
          marginBottom: "22px",
          minHeight: "200px",
          background: "#090b0e",
          display: "flex",
          alignItems: "flex-end"
        }}
      >
        <img
          src="/banners/fuel.jpg"
          alt="Athlete nutrition and whole food recovery meal"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.48,
            filter: "contrast(110%)"
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            background: "linear-gradient(180deg, rgba(9, 11, 14, 0.14) 0%, rgba(9, 11, 14, 0.94) 100%)",
            padding: "36px 24px 22px"
          }}
        >
          <span
            style={{
              display: "block",
              fontSize: "11.5px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "var(--ok)",
              textTransform: "uppercase",
              marginBottom: "6px"
            }}
          >
            Recovery & Nutrition
          </span>
          <h1 className="pg" style={{ margin: 0, fontSize: "clamp(1.75rem, 3.6vw, 2.5rem)" }}>
            Fuel for <em>Relative Strength</em>
          </h1>
        </div>
      </section>

      <p className="sub">
        Training writes the check; nutrition and sleep cash it. Dial in your daily calories, protein range, and hydration below.
      </p>

      {/* Interactive Macro & Hydration Calculator */}
      <div className="card" style={{ marginBottom: "24px", borderColor: "var(--ln-strong)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "20px", margin: 0 }}>Daily Fuel Calculator</h2>
          <span className="mut sm">Tailored for bodyweight strength athletes</span>
        </div>

        <div className="grid g3" style={{ marginBottom: "18px", alignItems: "end" }}>
          <div>
            <label htmlFor="fuel-weight" className="mut sm" style={{ display: "block", fontWeight: 600, marginBottom: "6px" }}>
              Bodyweight ({unit})
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                id="fuel-weight"
                type="number"
                min={35}
                max={400}
                className="inp mono-num"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
              <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                {["kg", "lb"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    className={`fbtn ${unit === u ? "on" : ""}`}
                    style={{ minWidth: "46px", padding: "6px 10px" }}
                    onClick={() => handleUnitSwitch(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="mut sm" style={{ display: "block", fontWeight: 600, marginBottom: "6px" }}>
              Training Goal
            </span>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`fbtn ${goal === g.id ? "on" : ""}`}
                  style={{ flex: 1, fontSize: "12.5px", padding: "7px 10px" }}
                  onClick={() => setGoal(g.id)}
                >
                  {g.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mut sm" style={{ display: "block", fontWeight: 600, marginBottom: "6px" }}>
              Weekly Sessions
            </span>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {FREQUENCY.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`fbtn ${sessionsPerWeek === f.id ? "on" : ""}`}
                  style={{ flex: 1, fontSize: "12px", padding: "7px 8px" }}
                  onClick={() => setSessionsPerWeek(f.id)}
                >
                  {f.label.replace(" / wk", "")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Output Targets */}
        <div className="stats" style={{ marginTop: 0 }}>
          <div className="stat" style={{ background: "var(--bg)" }}>
            <b style={{ color: "var(--acc)" }}>{targets.calories.toLocaleString()}</b>
            <span>Daily kcal target</span>
          </div>
          <div className="stat" style={{ background: "var(--bg)" }}>
            <b style={{ color: "var(--ok)" }}>{targets.proteinTarget}g</b>
            <span>Protein ({targets.proteinMin}–{targets.proteinMax}g)</span>
          </div>
          <div className="stat" style={{ background: "var(--bg)" }}>
            <b>
              {targets.carbGrams}g / {targets.fatGrams}g
            </b>
            <span>Carbs / Fats</span>
          </div>
          <div className="stat" style={{ background: "var(--bg)" }}>
            <b style={{ color: "#60a5fa" }}>{targets.hydrationLiters}L</b>
            <span>Daily hydration</span>
          </div>
        </div>
      </div>

      {/* Core Principles */}
      <div className="grid g2">
        <div className="card">
          <b style={{ color: "var(--acc)", fontSize: "16px" }}>Protein First</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            1.6–2.2 g per kg bodyweight daily across 3–4 meals. Tendon and muscle remodeling happens between sessions.
          </p>
        </div>
        <div className="card">
          <b style={{ color: "var(--ok)", fontSize: "16px" }}>Hydration & Electrolytes</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            ~35 ml per kg daily plus training fluids. Grip endurance, joint lubrication, and handstand balance drop fast when dehydrated.
          </p>
        </div>
        <div className="card">
          <b style={{ color: "var(--warn)", fontSize: "16px" }}>Sleep Consolidates Skills</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            7–9 hours nightly. Your central nervous system refines complex motor patterns like muscle-ups and handstands during deep sleep.
          </p>
        </div>
        <div className="card">
          <b style={{ color: "var(--tx)", fontSize: "16px" }}>Relative Strength Balance</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Recomp at maintenance, lean mass at +250 kcal, or cut at −400 kcal while keeping protein anchored near the top of your range.
          </p>
        </div>
      </div>

      <div className="sect">
        <h2>A Solid Training Day</h2>
      </div>
      <div className="card">
        <ul className="rl">
          <li>
            <b>Breakfast</b>
            <span className="mut">Eggs + oats + berries — complete protein & slow glycogen</span>
          </li>
          <li>
            <b>Pre-training</b>
            <span className="mut">Banana or espresso, 60–90 min before bar work</span>
          </li>
          <li>
            <b>Post-training</b>
            <span className="mut">Salmon or steak + rice or sweet potato — repair & replenish</span>
          </li>
          <li>
            <b>Dinner</b>
            <span className="mut">Lean protein + greens + olive oil</span>
          </li>
          <li>
            <b>Evening Recovery</b>
            <span className="mut">Greek yogurt, almonds, and electrolyte water</span>
          </li>
        </ul>
      </div>

      <div className="sect">
        <h2>Joint & Tendon Health</h2>
      </div>
      <div className="grid g3">
        <div className="card">
          <b>Wrists</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Handstands and planche leans load wrists heavily — warm them up every session and stretch after.
          </p>
        </div>
        <div className="card">
          <b>Elbows</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Straight-arm work and high-volume pull-ups stress connective tissue — progress volume gradually.
          </p>
        </div>
        <div className="card">
          <b>Leanness</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Static levers scale directly with strength-to-weight ratio — staying athletic makes every progression cleaner.
          </p>
        </div>
      </div>
    </div>
  );
}
