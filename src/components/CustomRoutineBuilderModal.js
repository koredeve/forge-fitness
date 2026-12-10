"use client";
import React, { useState, useEffect } from "react";
import { EXDB, CATS } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { haptics } from "@/lib/haptics";

const DEFAULT_EXERCISES = [
  { x: "pushup", s: 3, r: "10", rest: 60 },
  { x: "plank", s: 3, sec: 30, rest: 30 }
];

export default function CustomRoutineBuilderModal({ isOpen, onClose, initialRoutine = null }) {
  const { saveCustomRoutine, startWorkout, showToast } = useFitness();

  const [routineName, setRoutineName] = useState("");
  const [category, setCategory] = useState("calis");
  const [level, setLevel] = useState(2);
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [searchQuery, setSearchQuery] = useState("");
  const [formError, setFormError] = useState("");

  const syncKey = isOpen ? initialRoutine?.id || "new" : "closed";
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen) {
      setRoutineName(initialRoutine?.n || "");
      setCategory(initialRoutine?.cat || "calis");
      setLevel(initialRoutine?.lv || 2);
      setExercises(
        initialRoutine?.ex && initialRoutine.ex.length > 0
          ? initialRoutine.ex.map((item) => ({ ...item }))
          : DEFAULT_EXERCISES.map((item) => ({ ...item }))
      );
      setSearchQuery("");
      setFormError("");
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredExercises = EXDB.filter((e) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      e.n.toLowerCase().includes(q) ||
      e.cat.toLowerCase().includes(q) ||
      e.ms.toLowerCase().includes(q)
    );
  });

  const handleAddExercise = (exId) => {
    const exObj = EXDB.find((e) => e.id === exId);
    if (!exObj) return;

    const isHold = ["plank", "sidep", "hollow", "frontlev", "wrist", "dloc", "dog"].includes(exObj.id);
    const newEx = isHold
      ? { x: exObj.id, s: 3, sec: 30, rest: 30 }
      : { x: exObj.id, s: 3, r: "10", rest: 60 };

    setExercises((prev) => [...prev, newEx]);
    setSearchQuery("");
    setFormError("");
    haptics.light();
    showToast(`Added ${exObj.n}`);
  };

  const handleRemoveExercise = (idx) => {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
    haptics.light();
  };

  const handleMoveExercise = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= exercises.length) return;
    setExercises((prev) => {
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
    haptics.light();
  };

  const handleUpdateExercise = (idx, field, value) => {
    setExercises((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const handleToggleMode = (idx) => {
    setExercises((prev) => {
      const copy = [...prev];
      const item = { ...copy[idx] };
      if (item.sec != null) {
        delete item.sec;
        item.r = "10";
      } else {
        delete item.r;
        item.sec = 30;
      }
      copy[idx] = item;
      return copy;
    });
    haptics.light();
  };

  const totalSeconds = exercises.reduce((acc, e) => {
    const sets = e.s || 3;
    const workTime = e.sec != null ? Number(e.sec) || 30 : 35;
    const restTime = Number(e.rest) || 45;
    return acc + sets * (workTime + restTime);
  }, 0);
  const estimatedMins = Math.max(5, Math.round(totalSeconds / 60));

  const handleSave = async (andStart = false) => {
    if (!routineName.trim()) {
      setFormError("Please enter a routine name before saving.");
      return;
    }
    if (exercises.length === 0) {
      setFormError("Add at least one exercise to your routine.");
      return;
    }

    const routineData = {
      id: initialRoutine?.id || `custom_${Date.now()}`,
      n: routineName.trim(),
      cat: category,
      lv: level,
      mins: estimatedMins,
      tag: `Custom · ${exercises.length} Exercises`,
      ex: exercises
    };

    const saved = await saveCustomRoutine(routineData);
    haptics.success();

    if (andStart) {
      startWorkout(saved);
    }
    onClose();
  };

  return (
    <div
      className="ov show"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ zIndex: 300 }}
      role="dialog"
      aria-modal="true"
      aria-label={initialRoutine ? "Edit custom routine" : "Build custom routine"}
    >
      <div
        className="sheet"
        style={{
          maxWidth: "600px",
          maxHeight: "90dvh",
          display: "flex",
          flexDirection: "column",
          padding: "22px"
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
          <div>
            <span className="cali-acc">Workout Builder</span>
            <h3 style={{ fontSize: "22px", margin: "2px 0 0" }}>
              {initialRoutine ? "Edit Routine" : "Build Custom Routine"}
            </h3>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close routine builder">
            ✕
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            style={{
              background: "rgba(248, 113, 113, 0.12)",
              border: "1px solid rgba(248, 113, 113, 0.4)",
              color: "#fca5a5",
              padding: "9px 12px",
              borderRadius: "10px",
              fontSize: "12.5px",
              marginBottom: "12px"
            }}
          >
            {formError}
          </div>
        )}

        {/* Scrollable Form Body */}
        <div style={{ overflowY: "auto", paddingRight: "4px", flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="f">
            <label htmlFor="routine-name">Routine Name</label>
            <input
              id="routine-name"
              type="text"
              className="inp"
              placeholder="e.g. Muscle-Up Power & Core"
              value={routineName}
              onChange={(e) => {
                setRoutineName(e.target.value);
                setFormError("");
              }}
            />
          </div>

          <div className="grid g2" style={{ gap: "12px" }}>
            <div className="f">
              <label htmlFor="routine-cat">Category</label>
              <select
                id="routine-cat"
                className="inp"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.entries(CATS).map(([catKey, catObj]) => (
                  <option key={catKey} value={catKey}>
                    {catObj.n}
                  </option>
                ))}
              </select>
            </div>

            <div className="f">
              <label htmlFor="routine-lv">Difficulty</label>
              <select
                id="routine-lv"
                className="inp"
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
              >
                <option value={1}>Level 1 (Beginner)</option>
                <option value={2}>Level 2 (Intermediate)</option>
                <option value={3}>Level 3 (Advanced)</option>
              </select>
            </div>
          </div>

          {/* Exercise Sequence */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span className="mut" style={{ fontSize: "12.5px", fontWeight: 700 }}>
                Sequence ({exercises.length} exercises · ~{estimatedMins} min)
              </span>
            </div>

            {exercises.length === 0 ? (
              <div
                style={{
                  padding: "22px",
                  textAlign: "center",
                  border: "1px dashed var(--ln)",
                  borderRadius: "12px",
                  color: "var(--mut)",
                  fontSize: "13px"
                }}
              >
                No exercises added yet. Pick from the library below.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {exercises.map((item, idx) => {
                  const exObj = EXDB.find((e) => e.id === item.x) || { n: item.x };
                  const isSec = item.sec != null;

                  return (
                    <div
                      key={`${item.x}-${idx}`}
                      style={{
                        background: "var(--p2)",
                        border: "1px solid var(--ln)",
                        borderRadius: "12px",
                        padding: "12px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="mono-num" style={{ color: "var(--acc)", fontSize: "12px", fontWeight: 700 }}>
                            {idx + 1}.
                          </span>
                          <b style={{ fontSize: "14px" }}>{exObj.n}</b>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ minHeight: "32px", padding: "0 8px" }}
                            disabled={idx === 0}
                            onClick={() => handleMoveExercise(idx, -1)}
                            aria-label={`Move ${exObj.n} up`}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ minHeight: "32px", padding: "0 8px" }}
                            disabled={idx === exercises.length - 1}
                            onClick={() => handleMoveExercise(idx, 1)}
                            aria-label={`Move ${exObj.n} down`}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="btn gh sm"
                            style={{ minHeight: "32px", padding: "0 8px", color: "var(--danger)" }}
                            onClick={() => handleRemoveExercise(idx)}
                            aria-label={`Remove ${exObj.n}`}
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr", gap: "8px", alignItems: "end" }}>
                        <div>
                          <span className="mut" style={{ fontSize: "11px", display: "block", marginBottom: "3px" }}>Sets</span>
                          <select
                            className="inp"
                            value={item.s}
                            onChange={(e) => handleUpdateExercise(idx, "s", Number(e.target.value))}
                            style={{ minHeight: "36px", padding: "6px 8px", fontSize: "12.5px" }}
                          >
                            {[1, 2, 3, 4, 5, 6, 8, 10].map((s) => (
                              <option key={s} value={s}>{s} sets</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
                            <span className="mut" style={{ fontSize: "11px" }}>{isSec ? "Hold (s)" : "Reps"}</span>
                            <button
                              type="button"
                              onClick={() => handleToggleMode(idx)}
                              style={{ color: "var(--acc2)", fontSize: "10.5px", fontWeight: 700 }}
                            >
                              Switch to {isSec ? "Reps" : "Sec"}
                            </button>
                          </div>
                          {isSec ? (
                            <input
                              type="number"
                              className="inp"
                              min={5}
                              max={300}
                              step={5}
                              value={item.sec}
                              onChange={(e) => handleUpdateExercise(idx, "sec", Number(e.target.value))}
                              style={{ minHeight: "36px", padding: "6px 8px", fontSize: "12.5px" }}
                            />
                          ) : (
                            <input
                              type="text"
                              className="inp"
                              value={item.r}
                              onChange={(e) => handleUpdateExercise(idx, "r", e.target.value)}
                              style={{ minHeight: "36px", padding: "6px 8px", fontSize: "12.5px" }}
                            />
                          )}
                        </div>

                        <div>
                          <span className="mut" style={{ fontSize: "11px", display: "block", marginBottom: "3px" }}>Rest</span>
                          <select
                            className="inp"
                            value={item.rest}
                            onChange={(e) => handleUpdateExercise(idx, "rest", Number(e.target.value))}
                            style={{ minHeight: "36px", padding: "6px 8px", fontSize: "12.5px" }}
                          >
                            <option value={15}>15s</option>
                            <option value={30}>30s</option>
                            <option value={45}>45s</option>
                            <option value={60}>60s</option>
                            <option value={90}>90s</option>
                            <option value={120}>120s</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Exercise Picker */}
          <div style={{ border: "1px solid var(--ln)", borderRadius: "12px", padding: "14px", background: "var(--bg)" }}>
            <label htmlFor="picker-search" style={{ display: "block", fontSize: "12.5px", fontWeight: 700, marginBottom: "8px" }}>
              Add Exercise from Library ({EXDB.length} movements)
            </label>

            <input
              id="picker-search"
              type="text"
              className="inp"
              placeholder="Search exercise (pull-up, plank, squat...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ marginBottom: "10px", minHeight: "38px", fontSize: "13px" }}
            />

            <div
              style={{
                maxHeight: "150px",
                overflowY: "auto",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(148px, 1fr))",
                gap: "6px"
              }}
            >
              {filteredExercises.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className="btn gh sm"
                  style={{
                    justifyContent: "flex-start",
                    fontSize: "12px",
                    overflow: "hidden",
                    textOverflow: "ellipsis"
                  }}
                  onClick={() => handleAddExercise(e.id)}
                >
                  <span style={{ color: "var(--acc)", fontWeight: 800 }}>+</span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{e.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            paddingTop: "14px",
            borderTop: "1px solid var(--ln)",
            flexWrap: "wrap",
            gap: "10px"
          }}
        >
          <button type="button" className="btn gh" onClick={onClose}>
            Cancel
          </button>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn gh"
              style={{ borderColor: "var(--acc)", color: "var(--acc2)" }}
              onClick={() => handleSave(false)}
            >
              Save Routine
            </button>
            <button type="button" className="btn" onClick={() => handleSave(true)}>
              Save & Start
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
