"use client";
import React, { useState, useEffect, useRef } from "react";
import { useFitness } from "@/context/FitnessContext";
import { haptics } from "@/lib/haptics";

const PRESETS = [
  { label: "Tabata 20/10 ×8", work: 20, rest: 10, rounds: 8 },
  { label: "HIIT 40/20 ×10", work: 40, rest: 20, rounds: 10 },
  { label: "Core 45/15 ×6", work: 45, rest: 15, rounds: 6 },
  { label: "EMOM 50/10 ×10", work: 50, rest: 10, rounds: 10 }
];

export default function Timer() {
  const { playBeep } = useFitness();

  const [workSec, setWorkSec] = useState(30);
  const [restSec, setRestSec] = useState(15);
  const [rounds, setRounds] = useState(8);

  const [curPhase, setCurPhase] = useState("IDLE"); // IDLE, WORK, REST, DONE
  const [curRound, setCurRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [paused, setPaused] = useState(false);

  const stateRef = useRef({ phase: "IDLE", round: 1, timeLeft: 30, workSec: 30, restSec: 15, rounds: 8 });

  useEffect(() => {
    stateRef.current = { phase: curPhase, round: curRound, timeLeft, workSec, restSec, rounds };
  }, [curPhase, curRound, timeLeft, workSec, restSec, rounds]);

  const activeDuration = curPhase === "REST" ? Math.max(1, restSec) : Math.max(1, workSec);
  const displayedTime = curPhase === "IDLE" ? workSec : timeLeft;
  const ratio = curPhase === "IDLE" ? 1 : curPhase === "DONE" ? 0 : Math.max(0, Math.min(1, timeLeft / activeDuration));
  const strokeDashoffset = 628 * (1 - ratio);

  const totalSec = rounds * workSec + Math.max(0, rounds - 1) * restSec;
  const totalLabel = `${Math.floor(totalSec / 60)}m ${totalSec % 60}s`;

  const startTimer = () => {
    haptics.medium();
    setPaused(false);
    setCurPhase("WORK");
    setCurRound(1);
    setTimeLeft(workSec);
    stateRef.current = { phase: "WORK", round: 1, timeLeft: workSec, workSec, restSec, rounds };
    playBeep(880, 0.18);
  };

  const togglePause = () => {
    haptics.light();
    setPaused((p) => !p);
  };

  const resetTimer = () => {
    haptics.light();
    setPaused(false);
    setCurPhase("IDLE");
    setCurRound(1);
    setTimeLeft(workSec);
  };

  const applyPreset = (w, r, rnd) => {
    setPaused(false);
    setCurPhase("IDLE");
    setCurRound(1);
    setWorkSec(w);
    setRestSec(r);
    setRounds(rnd);
    setTimeLeft(w);
  };

  useEffect(() => {
    if ((curPhase !== "WORK" && curPhase !== "REST") || paused) {
      return;
    }

    const id = setInterval(() => {
      const s = stateRef.current;
      const nextTime = s.timeLeft - 1;

      if (nextTime >= 1 && nextTime <= 3) {
        playBeep(660, 0.08);
        haptics.countdown();
      }

      if (nextTime <= 0) {
        if (s.phase === "WORK") {
          if (s.round >= s.rounds) {
            stateRef.current = { ...s, phase: "DONE", timeLeft: 0 };
            setCurPhase("DONE");
            setTimeLeft(0);
            haptics.success();
            playBeep(1100, 0.35);
            return;
          }
          if (s.restSec > 0) {
            stateRef.current = { ...s, phase: "REST", timeLeft: s.restSec };
            setCurPhase("REST");
            setTimeLeft(s.restSec);
            haptics.light();
            playBeep(440, 0.22);
          } else {
            const nextRnd = s.round + 1;
            stateRef.current = { ...s, phase: "WORK", round: nextRnd, timeLeft: s.workSec };
            setCurRound(nextRnd);
            setCurPhase("WORK");
            setTimeLeft(s.workSec);
            haptics.medium();
            playBeep(880, 0.22);
          }
        } else {
          const nextRnd = s.round + 1;
          stateRef.current = { ...s, phase: "WORK", round: nextRnd, timeLeft: s.workSec };
          setCurRound(nextRnd);
          setCurPhase("WORK");
          setTimeLeft(s.workSec);
          haptics.medium();
          playBeep(880, 0.22);
        }
        return;
      }

      stateRef.current = { ...s, timeLeft: nextTime };
      setTimeLeft(nextTime);
    }, 1000);

    return () => clearInterval(id);
  }, [curPhase, paused, playBeep]);

  const isRunning = curPhase === "WORK" || curPhase === "REST";

  return (
    <div className="vw active" id="v-timer">
      <h1 className="pg">Interval Timer</h1>
      <p className="sub">
        Tabata, EMOM, or custom interval rounds with audio cues and haptics. Set work, set rest, and go.
      </p>

      <div className="tgrid">
        {/* Controls Column */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "14px" }}>
            <h3 style={{ fontSize: "18px", margin: 0 }}>Configuration</h3>
            <span className="mut mono-num" style={{ fontSize: "12px" }}>
              Total: {totalLabel}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <label className="tf">
              Work (seconds)
              <input
                type="number"
                min={5}
                max={600}
                value={workSec}
                onChange={(e) => {
                  const val = Math.max(5, Math.min(600, parseInt(e.target.value, 10) || 5));
                  setWorkSec(val);
                  if (curPhase === "IDLE") setTimeLeft(val);
                }}
                disabled={isRunning}
              />
            </label>
            <label className="tf">
              Rest (seconds)
              <input
                type="number"
                min={0}
                max={300}
                value={restSec}
                onChange={(e) => setRestSec(Math.max(0, Math.min(300, parseInt(e.target.value, 10) || 0)))}
                disabled={isRunning}
              />
            </label>
            <label className="tf">
              Total Rounds
              <input
                type="number"
                min={1}
                max={50}
                value={rounds}
                onChange={(e) => setRounds(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
                disabled={isRunning}
              />
            </label>
          </div>

          <div style={{ marginTop: "18px", display: "flex", gap: "8px" }}>
            {!isRunning ? (
              <button type="button" className="btn" style={{ flex: 1 }} onClick={startTimer}>
                {curPhase === "DONE" ? "▶ Restart Timer" : "▶ Start Timer"}
              </button>
            ) : (
              <>
                <button type="button" className="btn" style={{ flex: 1 }} onClick={togglePause}>
                  {paused ? "▶ Resume" : "❚❚ Pause"}
                </button>
                <button type="button" className="btn gh" onClick={resetTimer}>
                  Reset
                </button>
              </>
            )}
          </div>

          <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--ln)" }}>
            <span className="mut sm" style={{ display: "block", marginBottom: "8px", fontWeight: 600 }}>
              Quick Presets
            </span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {PRESETS.map((p) => {
                const isSelected = workSec === p.work && restSec === p.rest && rounds === p.rounds;
                return (
                  <button
                    key={p.label}
                    type="button"
                    className={`fbtn ${isSelected ? "on" : ""}`}
                    style={{ fontSize: "12px", padding: "6px 11px", minHeight: "36px" }}
                    onClick={() => applyPreset(p.work, p.rest, p.rounds)}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clock Ring Column */}
        <div
          className="card"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "340px",
            gap: "14px"
          }}
        >
          <div className="ring">
            <svg width="240" height="240" viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="100" stroke="var(--ln)" strokeWidth="12" fill="none" />
              <circle
                cx="120"
                cy="120"
                r="100"
                stroke={curPhase === "REST" ? "var(--ok)" : curPhase === "DONE" ? "var(--ok)" : "var(--acc)"}
                strokeWidth="12"
                fill="none"
                strokeDasharray="628"
                strokeDashoffset={Number.isNaN(strokeDashoffset) ? 0 : strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 0.25s linear" }}
              />
            </svg>

            <div className="cin">
              <span
                className={`ph ${curPhase === "WORK" ? "WORK" : curPhase === "REST" ? "REST" : ""}`}
                style={{ fontSize: "13px" }}
              >
                {paused ? "PAUSED" : curPhase === "IDLE" ? "READY" : curPhase}
              </span>
              <b>{displayedTime}</b>
              <span className="mut sm">
                {curPhase === "IDLE"
                  ? "Tap Start"
                  : curPhase === "DONE"
                  ? "Session Complete"
                  : `Round ${curRound} / ${rounds}`}
              </span>
            </div>
          </div>

          <div className="meta-row" style={{ justifyContent: "center" }}>
            <span>Work {workSec}s</span>
            <span className="meta-sep">·</span>
            <span>Rest {restSec}s</span>
            <span className="meta-sep">·</span>
            <span>{rounds} rounds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
