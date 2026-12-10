"use client";
import React, { useState } from "react";
import { SKILLS, WORKOUTS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import SkillTreeVisual from "@/components/SkillTreeVisual";
import WorkoutModal from "@/components/WorkoutModal";
import ExerciseModal from "@/components/ExerciseModal";
import { haptics } from "@/lib/haptics";

// Free tier access list (Pull-Up & Dip up to Lv2)
const FREE_SKILLS = ["pullup", "dip"];

const SKILL_TO_EX_ALIAS = {
  flev: "frontlev",
  pullup: "pullup",
  dip: "dip",
  muscleup: "muscleup",
  planche: "planche",
  hstand: "hstand",
  pistol: "pistol",
  nordic: "nordic",
  lsit: "lsit"
};

export default function Calis() {
  const { skills, toggleSkill, getSkillsPct, startWorkout } = useFitness();
  const { user, isPro, openProModal, openAuthModal } = useAuth();

  const [openSkills, setOpenSkills] = useState({
    pullup: true
  });
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [selectedEx, setSelectedEx] = useState(null);

  const toggleOpen = (id) => {
    setOpenSkills((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const masteryPct = getSkillsPct();

  const openFormPreview = (levelTitle, skillId) => {
    const cleanTitle = levelTitle.split("·")[0].trim().toLowerCase();
    const aliasId = SKILL_TO_EX_ALIAS[skillId] || skillId;
    const match =
      EXDB.find((e) => levelTitle.toLowerCase().includes(e.n.toLowerCase())) ||
      EXDB.find((e) => e.n.toLowerCase().includes(cleanTitle)) ||
      EXDB.find((e) => e.id === aliasId) ||
      EXDB.find((e) => e.cat === "calis");
    setSelectedEx(match);
  };

  const handleLevelClick = (skillId, levelIdx, skillName) => {
    const isLevelLocked = !isPro && (!FREE_SKILLS.includes(skillId) || levelIdx >= 2);
    if (isLevelLocked) {
      haptics.countdown();
      openProModal(`${skillName} (Level ${levelIdx + 1})`);
      return;
    }
    haptics.medium();
    toggleSkill(skillId, levelIdx);
  };

  const totalLevels = SKILLS.reduce((sum, s) => sum + s.lv.length, 0);
  const doneLevels = SKILLS.reduce((sum, s) => sum + (skills[s.id] || []).filter(Boolean).length, 0);

  return (
    <div className="vw active" id="v-calis">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="pg">
            Calisthenics <em>Hub</em>
          </h1>
          <p className="sub" style={{ marginBottom: "14px" }}>
            Your body is the barbell. Climb {SKILLS.length} progressive skill ladders, inspect form guides, and track strict bodyweight standards.
          </p>
        </div>

        {!isPro && (
          <button
            type="button"
            className="btn sm"
            onClick={() => openProModal("All Calisthenics Master Trees")}
          >
            Unlock All {SKILLS.length} Trees
          </button>
        )}
      </div>

      {!user && (
        <div
          className="card"
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            background: "var(--p2)"
          }}
        >
          <span className="mut sm">
            Guest mode: Pull-Up & Dip Levels 1–2 are unlocked and saved on this device. Sign in to sync or start your 7-day PRO trial.
          </span>
          <button
            type="button"
            className="btn gh sm"
            onClick={() => openAuthModal("Sign in to sync your skill mastery across devices.", "signup")}
          >
            Sign In / Free Trial
          </button>
        </div>
      )}

      <div className="stats" style={{ marginTop: 0 }}>
        <div className="stat">
          <b style={{ color: "var(--acc)" }}>{masteryPct}%</b>
          <span>Overall mastery</span>
        </div>
        <div className="stat">
          <b>
            {doneLevels} / {totalLevels}
          </b>
          <span>Standards met</span>
        </div>
        <div className="stat">
          <b>{SKILLS.length}</b>
          <span>Skill ladders</span>
        </div>
        <div className="stat">
          <b>{isPro ? "PRO" : "FREE"}</b>
          <span>Current tier</span>
        </div>
      </div>

      <div className="sect">
        <h2>Skill Trees</h2>
        <span className="mut">{SKILLS.length} mastery progressions</span>
      </div>

      <div className="grid g2" id="skGrid" style={{ alignItems: "start" }}>
        {SKILLS.map((s) => {
          const userLevels = skills[s.id] || [];
          const doneCount = s.lv.filter((_, i) => userLevels[i]).length;
          const pct = Math.round((doneCount / s.lv.length) * 100);
          const isOpen = !!openSkills[s.id];
          const isSkillLocked = !isPro && !FREE_SKILLS.includes(s.id);

          return (
            <div
              key={s.id}
              className={`card skill ${isOpen ? "open" : ""}`}
              id={`sk-${s.id}`}
              style={{
                background: isSkillLocked ? "rgba(17, 21, 27, 0.72)" : "var(--p)"
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  textAlign: "left"
                }}
                onClick={() => toggleOpen(s.id)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <SkillTreeVisual skillId={s.id} label={s.n} active={!isSkillLocked} />
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span>{s.n}</span>
                      {isSkillLocked && (
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--acc)", letterSpacing: "0.04em" }}>
                          PRO
                        </span>
                      )}
                    </h4>
                    <span className="mut sm" style={{ fontSize: "12.5px" }}>
                      {doneCount} of {s.lv.length} standards · {isOpen ? "Hide" : "Expand"}
                    </span>
                  </div>
                </div>
                <span className="pct" style={{ fontSize: "18px", fontWeight: 800, flexShrink: 0 }}>
                  {pct}%
                </span>
              </button>

              <div className="pb" style={{ marginTop: "12px" }}>
                <i style={{ width: `${pct}%` }}></i>
              </div>

              {isOpen && (
                <div className="lvls" style={{ display: "block", marginTop: "14px" }}>
                  {s.lv.map((l, i) => {
                    const isProLocked = !isPro && (!FREE_SKILLS.includes(s.id) || i >= 2);
                    const isMastered = !!userLevels[i];
                    const isCurrentTarget = !isMastered && i === doneCount && !isProLocked;

                    return (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          padding: "10px 12px",
                          margin: "7px 0",
                          borderRadius: "10px",
                          border: isCurrentTarget
                            ? "1px solid rgba(255, 107, 44, 0.5)"
                            : "1px solid var(--ln)",
                          background: isCurrentTarget
                            ? "rgba(255, 107, 44, 0.06)"
                            : isMastered
                            ? "rgba(52, 211, 153, 0.06)"
                            : "var(--bg)",
                          opacity: isProLocked ? 0.72 : 1
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleLevelClick(s.id, i, s.n)}
                          style={{
                            display: "flex",
                            gap: "10px",
                            alignItems: "flex-start",
                            flex: 1,
                            textAlign: "left",
                            minWidth: 0
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              width: "20px",
                              height: "20px",
                              borderRadius: "6px",
                              marginTop: "2px",
                              flexShrink: 0,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "12px",
                              fontWeight: 800,
                              background: isMastered ? "var(--ok)" : "transparent",
                              color: isMastered ? "#090b0e" : isProLocked ? "var(--acc)" : "var(--mut)",
                              border: isMastered ? "1px solid var(--ok)" : "1px solid var(--ln-strong)"
                            }}
                          >
                            {isProLocked ? "🔒" : isMastered ? "✓" : ""}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              <b
                                style={{
                                  color: isMastered ? "var(--ok)" : isCurrentTarget ? "var(--acc)" : "var(--tx)",
                                  fontSize: "13.5px"
                                }}
                              >
                                Lv{i + 1} · {l[0]}
                              </b>
                              {isProLocked && (
                                <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--acc)" }}>PRO</span>
                              )}
                              {isCurrentTarget && (
                                <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--acc2)" }}>Next Target</span>
                              )}
                            </div>
                            <span className="mut" style={{ display: "block", fontSize: "12px", marginTop: "2px" }}>
                              {l[1]}
                            </span>
                          </div>
                        </button>

                        <button
                          type="button"
                          className="btn gh sm"
                          style={{ fontSize: "11.5px", flexShrink: 0 }}
                          onClick={() => openFormPreview(l[0], s.id)}
                        >
                          Form
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="sect">
        <h2>Calisthenics Workouts</h2>
        <span className="mut">Preview routine or start immediately</span>
      </div>

      <div className="grid g3">
        {WORKOUTS.filter((w) => w.cat === "calis").map((w) => (
          <div
            key={w.id}
            className="card cl"
            style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}
            onClick={() => setSelectedWorkout(w)}
          >
            <div>
              <div className="meta-row" style={{ marginBottom: "8px" }}>
                <span style={{ color: "var(--acc)" }}>Calisthenics</span>
                <span className="meta-sep">·</span>
                <span className={`lv${w.lv}`}>Level {w.lv}</span>
                <span className="meta-sep">·</span>
                <span>~{w.mins} min</span>
              </div>
              <b style={{ display: "block", fontSize: "17px" }}>{w.n}</b>
              <div className="mut sm" style={{ marginTop: "4px" }}>
                {w.tag}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                className="btn gh sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedWorkout(w);
                }}
              >
                Preview
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={(e) => {
                  e.stopPropagation();
                  startWorkout(w.id);
                }}
              >
                Start →
              </button>
            </div>
          </div>
        ))}
      </div>

      <WorkoutModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />
      <ExerciseModal
        exercise={selectedEx}
        onClose={() => setSelectedEx(null)}
        onSelectExercise={(ex) => setSelectedEx(ex)}
      />
    </div>
  );
}
