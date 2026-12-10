"use client";
import React, { useState, useEffect, useRef } from "react";
import { CATS, EXDB } from "@/data/db";
import MotionCoach from "./MotionCoach";
import ExerciseVideoPlayer from "./ExerciseVideoPlayer";

const TOON_IMAGES = {
  pullup: "/illustrations/pullup.jpg",
  chinup: "/illustrations/pullup.jpg",
  negpull: "/illustrations/pullup.jpg",
  exppull: "/illustrations/pullup.jpg",
  muscleup: "/illustrations/muscleup.jpg",
  planche: "/illustrations/planche.jpg",
  hstand: "/illustrations/hstand.jpg",
  hspu: "/illustrations/hstand.jpg",
  pike: "/illustrations/hstand.jpg",
  flev: "/illustrations/flev.jpg",
  frontlev: "/illustrations/flev.jpg",
  lsit: "/illustrations/lsit.jpg",
  pistol: "/illustrations/pistol.jpg"
};

export default function ExerciseModal({ exercise, onClose, onSelectExercise }) {
  const [viewMode, setViewMode] = useState("video");
  const openTimeRef = useRef(0);

  const exId = exercise?.id || null;
  const [prevExId, setPrevExId] = useState(exId);
  if (exId !== prevExId) {
    setPrevExId(exId);
    if (exId) {
      setViewMode("video");
    }
  }

  useEffect(() => {
    if (!exercise) return;
    openTimeRef.current = Date.now();

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exercise, onClose]);

  if (!exercise) return null;

  const regObj = EXDB.find((e) => e.n.toLowerCase() === exercise.reg?.toLowerCase());
  const progObj = EXDB.find((e) => e.n.toLowerCase() === exercise.prog?.toLowerCase());
  const toonImg = TOON_IMAGES[exercise.id] || null;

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
      aria-label={`${exercise.n} movement analysis`}
    >
      <div className="sheet" style={{ maxWidth: "720px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div>
            <div className="meta-row" style={{ marginBottom: "6px" }}>
              <span style={{ color: CATS[exercise.cat]?.c || "var(--acc)" }}>
                {CATS[exercise.cat]?.n || exercise.cat}
              </span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span className={`lv${exercise.lv}`}>Level {exercise.lv}</span>
              <span className="meta-sep" aria-hidden="true">·</span>
              <span>Equipment: {exercise.eq}</span>
            </div>
            <h3 style={{ margin: 0, fontSize: "24px" }}>{exercise.n}</h3>
            <div className="mut sm" style={{ marginTop: "4px" }}>{exercise.ms}</div>
          </div>

          <button type="button" className="xbtn" onClick={onClose} aria-label="Close exercise details">
            ✕
          </button>
        </div>

        <p style={{ marginTop: "12px", color: "var(--tx)", fontSize: "14.5px" }}>{exercise.d}</p>

        {/* Visual Mode Switcher */}
        <div style={{ display: "flex", gap: "8px", marginTop: "16px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn sm ${viewMode === "video" ? "" : "gh"}`}
            onClick={() => setViewMode("video")}
          >
            HD Video & Slow-Mo
          </button>
          <button
            type="button"
            className={`btn sm ${viewMode === "motion" ? "" : "gh"}`}
            onClick={() => setViewMode("motion")}
          >
            Biomechanical Guide
          </button>
          {toonImg && (
            <button
              type="button"
              className={`btn sm ${viewMode === "toon" ? "" : "gh"}`}
              onClick={() => setViewMode("toon")}
            >
              Form Artwork
            </button>
          )}
        </div>

        {viewMode === "video" && (
          <ExerciseVideoPlayer exerciseId={exercise.id} exerciseName={exercise.n} />
        )}

        {viewMode === "motion" && (
          <MotionCoach exerciseId={exercise.id} exerciseName={exercise.n} />
        )}

        {viewMode === "toon" && toonImg && (
          <div style={{ marginTop: "14px", background: "var(--p2)", border: "1px solid var(--ln)", borderRadius: "14px", padding: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <b style={{ fontSize: "14px", color: "var(--tx)" }}>Form Illustration</b>
              <span className="mut" style={{ fontSize: "12px" }}>Reference stance</span>
            </div>
            <div style={{ position: "relative", width: "100%", maxHeight: "360px", overflow: "hidden", borderRadius: "10px" }}>
              <img
                src={toonImg}
                alt={`${exercise.n} form illustration`}
                referrerPolicy="no-referrer"
                style={{ width: "100%", height: "auto", maxHeight: "360px", objectFit: "cover", display: "block" }}
              />
            </div>
          </div>
        )}

        <div className="grid g2" style={{ marginTop: "18px", gap: "14px" }}>
          <div style={{ background: "var(--p2)", border: "1px solid var(--ln)", borderRadius: "14px", padding: "14px" }}>
            <b style={{ fontSize: "13px", color: "var(--ok)", display: "block", marginBottom: "8px" }}>
              Execution Cues
            </b>
            <ul className="rl" style={{ margin: 0 }}>
              {exercise.cu?.map((c, i) => (
                <li key={i} style={{ padding: "6px 0", justifyContent: "flex-start" }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ background: "var(--p2)", border: "1px solid var(--ln)", borderRadius: "14px", padding: "14px" }}>
            <b style={{ fontSize: "13px", color: "var(--danger)", display: "block", marginBottom: "8px" }}>
              Common Mistakes
            </b>
            <ul className="rl" style={{ margin: 0 }}>
              {exercise.bd?.map((c, i) => (
                <li key={i} style={{ padding: "6px 0", justifyContent: "flex-start" }}>
                  <span style={{ color: "var(--danger)", fontWeight: 700 }} aria-hidden="true">×</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ marginTop: "16px", background: "var(--p2)", border: "1px solid var(--ln)", borderRadius: "14px", padding: "14px" }}>
          <b style={{ fontSize: "13px", color: "var(--tx)", display: "block", marginBottom: "6px" }}>
            Progression Ladder
          </b>
          <ul className="rl" style={{ margin: 0 }}>
            <li>
              <span className="mut">Regression (Easier)</span>
              {regObj && onSelectExercise ? (
                <button
                  type="button"
                  onClick={() => onSelectExercise(regObj)}
                  style={{ color: "var(--acc2)", fontWeight: 600 }}
                >
                  {exercise.reg} →
                </button>
              ) : (
                <span>{exercise.reg}</span>
              )}
            </li>
            <li>
              <span className="mut">Next Progression (Harder)</span>
              {progObj && onSelectExercise ? (
                <button
                  type="button"
                  onClick={() => onSelectExercise(progObj)}
                  style={{ color: "var(--acc)", fontWeight: 700 }}
                >
                  {exercise.prog} →
                </button>
              ) : (
                <span>{exercise.prog}</span>
              )}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
