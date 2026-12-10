"use client";
import React, { useState } from "react";
import { PROGRAMS, WORKOUTS, CATS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import WorkoutModal from "@/components/WorkoutModal";
import CustomRoutineBuilderModal from "@/components/CustomRoutineBuilderModal";

const PROGRAM_BANNERS = {
  p1: "/banners/foundation.jpg",
  p2: "/banners/strength.jpg",
  p3: "/banners/hybrid.jpg"
};

// Foundation 30 is Free for all athletes; p2 & p3 require PRO
const FREE_PROGRAMS = ["p1"];

export default function Programs() {
  const { startWorkout, customRoutines = [], deleteCustomRoutine } = useFitness();
  const { user, isPro, openProModal } = useAuth();
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleProgramAction = (pId, pName, wId) => {
    const isLocked = !isPro && !FREE_PROGRAMS.includes(pId);
    if (isLocked) {
      openProModal(pName);
      return;
    }
    const w = WORKOUTS.find((item) => item.id === wId);
    setSelectedWorkout(w);
  };

  const handleDirectStart = (pId, pName, wId) => {
    const isLocked = !isPro && !FREE_PROGRAMS.includes(pId);
    if (isLocked) {
      openProModal(pName);
      return;
    }
    startWorkout(wId);
  };

  return (
    <div className="vw active" id="v-programs">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
        <div>
          <h1 className="pg">Programs</h1>
          <p className="sub" style={{ marginBottom: 0 }}>
            Pick a structured multi-week training split or build your own routine from all {EXDB.length} movements.
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn gh sm"
            onClick={() => {
              setEditingRoutine(null);
              setBuilderOpen(true);
            }}
          >
            + Build Custom Routine
          </button>

          {!isPro && (
            <button
              type="button"
              className="btn sm"
              onClick={() => openProModal("All Advanced Workout Programs")}
            >
              Unlock All {PROGRAMS.length} Programs
            </button>
          )}
        </div>
      </div>

      <div className="grid g2">
        {PROGRAMS.map((p) => {
          const bannerImg = PROGRAM_BANNERS[p.id] || "/banners/foundation.jpg";
          const isLocked = !isPro && !FREE_PROGRAMS.includes(p.id);

          return (
            <div key={p.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
              {/* Program Banner */}
              <div style={{ position: "relative", height: "160px", width: "100%", overflow: "hidden", background: "#090b0e" }}>
                <img
                  src={bannerImg}
                  alt={p.n}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: isLocked ? 0.38 : 0.6,
                    filter: "contrast(112%)"
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(17, 21, 27, 0.18) 0%, rgba(17, 21, 27, 0.96) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    padding: "16px 18px"
                  }}
                >
                  <div className="meta-row" style={{ marginBottom: "4px" }}>
                    <span style={{ color: CATS[p.cat]?.c || "var(--acc)" }}>{CATS[p.cat]?.n || "Calisthenics"}</span>
                    <span className="meta-sep">·</span>
                    <span className={`lv${p.lv}`}>Level {p.lv}</span>
                    <span className="meta-sep">·</span>
                    <span>{p.wks}</span>
                    {isLocked && (
                      <>
                        <span className="meta-sep">·</span>
                        <span style={{ color: "var(--acc)" }}>PRO</span>
                      </>
                    )}
                  </div>
                  <b style={{ display: "block", fontSize: "20px", color: "var(--tx)" }}>{p.n}</b>
                </div>
              </div>

              {/* Weekly Schedule */}
              <div style={{ padding: "18px" }}>
                <p className="mut sm">{p.focus}</p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(128px, 1fr))",
                    gap: "8px",
                    marginTop: "14px"
                  }}
                >
                  {p.days.map(([d, wId], idx) => {
                    const w = WORKOUTS.find((item) => item.id === wId);
                    return wId === "rest" ? (
                      <div key={idx} className="card" style={{ padding: "10px", borderStyle: "dashed", background: "var(--bg)" }}>
                        <b className="sm">{d}</b>
                        <div className="mut sm" style={{ fontSize: "12px", marginTop: "2px" }}>
                          Rest / recover
                        </div>
                      </div>
                    ) : (
                      <div
                        key={idx}
                        className="card cl"
                        style={{ padding: "10px", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "var(--bg)" }}
                        onClick={() => handleProgramAction(p.id, p.n, wId)}
                      >
                        <div>
                          <b className="sm">{d}</b>
                          <div className="sm" style={{ fontWeight: 600, fontSize: "12px", marginTop: "2px", lineHeight: 1.35 }}>
                            {w?.n}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn sm ${isLocked ? "gh" : ""}`}
                          style={{ marginTop: "10px", width: "100%", padding: "5px 8px", minHeight: "34px", fontSize: "12px" }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDirectStart(p.id, p.n, wId);
                          }}
                        >
                          {isLocked ? "🔒 PRO" : "Start →"}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="mut sm" style={{ marginTop: "14px", fontSize: "12.5px" }}>
                  Coaching note: {p.tip}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Athlete Routines */}
      <div className="sect" style={{ marginTop: "40px" }}>
        <div>
          <h2>Custom Athlete Routines</h2>
          <span className="mut">
            {user ? "Synced to your cloud profile" : "Saved locally on this device · Sign in to cloud sync"}
          </span>
        </div>
        <button
          type="button"
          className="btn sm"
          onClick={() => {
            setEditingRoutine(null);
            setBuilderOpen(true);
          }}
        >
          + Create Routine
        </button>
      </div>

      {customRoutines.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "36px 20px",
            borderStyle: "dashed"
          }}
        >
          <h3 style={{ fontSize: "19px", margin: "0 0 6px" }}>Build Your Signature Workout</h3>
          <p className="mut sm" style={{ maxWidth: "460px", margin: "0 auto 18px" }}>
            Combine any of the {EXDB.length} movements in the FORGE HIM library, configure sets, reps, or timed holds, and launch in the guided player.
          </p>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              setEditingRoutine(null);
              setBuilderOpen(true);
            }}
          >
            Build My First Routine
          </button>
        </div>
      ) : (
        <div className="grid g3">
          {customRoutines.map((routine) => {
            const isConfirming = confirmDeleteId === routine.id;
            return (
              <div
                key={routine.id}
                className="card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "12px"
                }}
              >
                <div>
                  <div className="meta-row" style={{ marginBottom: "8px" }}>
                    <span style={{ color: "var(--acc)" }}>Custom</span>
                    <span className="meta-sep">·</span>
                    <span>{routine.ex?.length || 0} exercises</span>
                    <span className="meta-sep">·</span>
                    <span>~{routine.mins} min</span>
                  </div>
                  <b style={{ fontSize: "18px", display: "block", marginBottom: "8px" }}>{routine.n}</b>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {(routine.ex || []).slice(0, 3).map((e, idx) => {
                      const exInfo = EXDB.find((item) => item.id === e.x);
                      return (
                        <span key={idx} className="chip" style={{ fontSize: "11.5px" }}>
                          {exInfo?.n || e.x} ×{e.s}
                        </span>
                      );
                    })}
                    {(routine.ex || []).length > 3 && (
                      <span className="chip" style={{ fontSize: "11.5px", borderStyle: "dashed" }}>
                        +{routine.ex.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {isConfirming ? (
                  <div style={{ display: "flex", gap: "8px", paddingTop: "12px", borderTop: "1px solid var(--ln)" }}>
                    <button
                      type="button"
                      className="btn sm"
                      style={{ flex: 1, background: "var(--danger)", color: "#090b0e" }}
                      onClick={() => {
                        deleteCustomRoutine(routine.id);
                        setConfirmDeleteId(null);
                      }}
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      className="btn gh sm"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "flex", gap: "8px", paddingTop: "12px", borderTop: "1px solid var(--ln)" }}>
                    <button
                      type="button"
                      className="btn sm"
                      style={{ flex: 1 }}
                      onClick={() => startWorkout(routine)}
                    >
                      ▶ Start
                    </button>
                    <button
                      type="button"
                      className="btn gh sm"
                      onClick={() => {
                        setEditingRoutine(routine);
                        setBuilderOpen(true);
                      }}
                      aria-label={`Edit ${routine.n}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn gh sm"
                      style={{ color: "var(--danger)" }}
                      onClick={() => setConfirmDeleteId(routine.id)}
                      aria-label={`Delete ${routine.n}`}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <WorkoutModal workout={selectedWorkout} onClose={() => setSelectedWorkout(null)} />

      <CustomRoutineBuilderModal
        isOpen={builderOpen}
        onClose={() => {
          setBuilderOpen(false);
          setEditingRoutine(null);
        }}
        initialRoutine={editingRoutine}
      />
    </div>
  );
}
