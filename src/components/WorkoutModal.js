"use client";
import React, { useEffect, useRef } from "react";
import { CATS, EXDB } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import { parseDurationSeconds } from "@/lib/fitnessLogic";

export default function WorkoutModal({ workout, onClose }) {
  const { startWorkout } = useFitness();
  const { user } = useAuth();
  const openTimeRef = useRef(0);

  useEffect(() => {
    if (!workout) return;
    openTimeRef.current = Date.now();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [workout, onClose]);

  if (!workout) return null;

  const handleStart = () => {
    startWorkout(workout);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (Date.now() - openTimeRef.current < 300) return;
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="ov show"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label={`${workout.n} workout overview`}
    >
      <div className="sheet">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div>
            <div className="meta-row" style={{ marginBottom: "6px" }}>
              <span style={{ color: CATS[workout.cat]?.c || "var(--acc)" }}>
                {CATS[workout.cat]?.n || workout.cat}
              </span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span className={`lv${workout.lv}`}>Level {workout.lv}</span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span>~{workout.mins} min</span>
            </div>
            <h3 style={{ fontSize: "24px", margin: 0 }}>{workout.n}</h3>
            <p className="mut sm" style={{ marginTop: "4px" }}>{workout.tag}</p>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close workout preview">
            ✕
          </button>
        </div>

        <ul className="rl" style={{ marginTop: "16px" }}>
          {workout.ex.map((e, i) => {
            const exObj = EXDB.find((item) => item.id === e.x) || { n: e.x };
            const hold = parseDurationSeconds(e.sec);
            const targetText = hold.seconds > 0 ? hold.label : `${e.r} reps`;
            return (
              <li key={i}>
                <b>{exObj.n}</b>
                <span className="mut sm mono-num">
                  {e.s} × {targetText} · {e.rest}s rest
                </span>
              </li>
            );
          })}
        </ul>

        {!user && (
          <p className="mut sm" style={{ marginTop: "12px", fontSize: "12px" }}>
            Guest mode saves completed sessions locally on this device. Sign in anytime for cloud sync.
          </p>
        )}

        <div style={{ marginTop: "18px", display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <button type="button" className="btn gh" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn" onClick={handleStart}>
            Start Guided Session
          </button>
        </div>
      </div>
    </div>
  );
}
