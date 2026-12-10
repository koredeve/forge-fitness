"use client";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useFitness } from "@/context/FitnessContext";
import { EXDB, SKILLS, EXERCISE_SKILL_MAP } from "@/data/db";
import { buildWorkoutSteps } from "@/lib/fitnessLogic";
import { haptics } from "@/lib/haptics";
import FlexCardModal from "@/components/FlexCardModal";
import {
  playHarmonicChime,
  playRestChime,
  playVictoryChime,
  playCountdownPip
} from "@/lib/chimes";

const EXERCISE_MEDIA = {
  pushup: { img: "/illustrations/pullup.jpg", video: "/videos/pushup.mp4" },
  diamond: { img: "/illustrations/pullup.jpg", video: "/videos/diamond.mp4" },
  dip: { img: "/illustrations/pullup.jpg", video: "/videos/dip.mp4" },
  pullup: { img: "/illustrations/pullup.jpg", video: "/videos/pullup.mp4" },
  chinup: { img: "/illustrations/pullup.jpg", video: "/videos/chinup.mp4" },
  negpull: { img: "/illustrations/pullup.jpg", video: "/videos/pullup.mp4" },
  exppull: { img: "/illustrations/pullup.jpg", video: "/videos/pullup.mp4" },
  scap: { img: "/illustrations/pullup.jpg", video: "/videos/scap.mp4" },
  row: { img: "/illustrations/pullup.jpg", video: "/videos/row.mp4" },
  muscleup: { img: "/illustrations/muscleup.jpg", video: "/videos/muscleup.mp4" },
  hstand: { img: "/illustrations/hstand.jpg", video: "/videos/hstand.mp4" },
  hspu: { img: "/illustrations/hstand.jpg", video: "/videos/hstand.mp4" },
  pike: { img: "/illustrations/hstand.jpg", video: "/videos/pike.mp4" },
  planche: { img: "/illustrations/planche.jpg", video: "/videos/planche.mp4" },
  frontlev: { img: "/illustrations/flev.jpg", video: "/videos/flev.mp4" },
  flev: { img: "/illustrations/flev.jpg", video: "/videos/flev.mp4" },
  lsit: { img: "/illustrations/lsit.jpg", video: "/videos/lsit.mp4" },
  legraise: { img: "/illustrations/lsit.jpg", video: "/videos/legraise.mp4" },
  rollout: { img: "/illustrations/lsit.jpg", video: "/videos/rollout.mp4" },
  hollow: { img: "/illustrations/lsit.jpg", video: "/videos/hollow.mp4" },
  plank: { img: "/illustrations/pullup.jpg", video: "/videos/plank.mp4" },
  sidep: { img: "/illustrations/pullup.jpg", video: "/videos/sidep.mp4" },
  squat: { img: "/illustrations/pistol.jpg", video: "/videos/squat.mp4" },
  squatbb: { img: "/illustrations/pistol.jpg", video: "/videos/squat.mp4" },
  bulg: { img: "/illustrations/pistol.jpg", video: "/videos/bulg.mp4" },
  pistol: { img: "/illustrations/pistol.jpg", video: "/videos/pistol.mp4" },
  calf: { img: "/illustrations/pistol.jpg", video: "/videos/calf.mp4" },
  bench: { img: "/illustrations/pullup.jpg", video: "/videos/bench.mp4" },
  ohp: { img: "/illustrations/hstand.jpg", video: "/videos/ohp.mp4" },
  dead: { img: "/illustrations/pistol.jpg", video: "/videos/dead.mp4" },
  burpee: { img: "/illustrations/pullup.jpg", video: "/videos/burpee.mp4" },
  rope: { img: "/illustrations/pistol.jpg", video: "/videos/rope.mp4" },
  kb: { img: "/illustrations/pistol.jpg", video: "/videos/kb.mp4" },
  wrist: { img: "/illustrations/hstand.jpg", video: "/videos/wrist.mp4" },
  dloc: { img: "/illustrations/pullup.jpg", video: "/videos/dloc.mp4" },
  dog: { img: "/illustrations/hstand.jpg", video: "/videos/dog.mp4" },
  nordic: { img: "/illustrations/lsit.jpg", video: "/videos/nordic.mp4" },
  sprint: { img: "/illustrations/pistol.jpg", video: "/videos/burpee.mp4" },
  run: { img: "/illustrations/pistol.jpg", video: "/videos/rope.mp4" },
  shadow: { img: "/illustrations/pullup.jpg", video: "/videos/burpee.mp4" },
  default: { img: "/illustrations/pullup.jpg", video: "/videos/pushup.mp4" }
};

export default function WorkoutPlayer() {
  const {
    activeSession,
    setActiveSession,
    sound,
    setSound,
    addLog,
    skills,
    advanceSkill,
    getStreak,
    getSkillsPct
  } = useFitness();

  const [stepIdx, setStepIdx] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [isDone, setIsDone] = useState(false);
  const [showFlexCard, setShowFlexCard] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [viewMode, setViewMode] = useState("video");
  const [earnedXp, setEarnedXp] = useState(0);
  const [showXpBadge, setShowXpBadge] = useState(false);
  const [completedMins, setCompletedMins] = useState(1);
  const startTimeRef = useRef(0);
  const videoRef = useRef(null);
  const soundRef = useRef(sound);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  const trainedSkills = useMemo(() => {
    if (!activeSession?.ex) return [];
    const skillIds = Array.from(
      new Set(activeSession.ex.map((e) => EXERCISE_SKILL_MAP[e.x]).filter(Boolean))
    );
    return skillIds.map((id) => SKILLS.find((s) => s.id === id)).filter(Boolean);
  }, [activeSession]);

  const speakVoice = useCallback((text) => {
    if (!soundRef.current || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.96;
      utter.pitch = 1.0;
      utter.volume = 0.9;
      window.speechSynthesis.speak(utter);
    } catch {
      // Speech fallback
    }
  }, []);

  const steps = useMemo(() => buildWorkoutSteps(activeSession, EXDB), [activeSession]);

  const [prevSession, setPrevSession] = useState(activeSession);
  if (activeSession !== prevSession) {
    setPrevSession(activeSession);
    if (activeSession && steps.length > 0) {
      setStepIdx(0);
      setIsDone(false);
      setIsRunning(true);
      setShowQuitConfirm(false);
      setEarnedXp(0);
      setCompletedMins(1);
      setTimer(steps[0].t || 0);
    }
  }

  useEffect(() => {
    if (activeSession && steps.length > 0) {
      startTimeRef.current = Date.now();
      playHarmonicChime(soundRef.current);
      speakVoice(`Get ready: ${steps[0].x}`);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [activeSession, steps, speakVoice]);

  const currentStep = steps[stepIdx];
  const activeExId = currentStep?.exId || "pushup";
  const media = EXERCISE_MEDIA[activeExId] || EXERCISE_MEDIA.default;

  const triggerXpAnimation = useCallback(() => {
    setEarnedXp((prev) => prev + 25);
    setShowXpBadge(true);
    setTimeout(() => setShowXpBadge(false), 1400);
  }, []);

  const finishWorkout = useCallback(() => {
    setIsDone(true);
    haptics.success();
    const mins = startTimeRef.current
      ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000))
      : 1;
    setCompletedMins(mins);
    if (activeSession) {
      addLog({
        d: new Date().toISOString().slice(0, 10),
        n: activeSession.n,
        cat: activeSession.cat,
        min: mins,
        xp: earnedXp + 50,
        exercises: activeSession.ex.map((e) => e.x)
      });
    }
    playVictoryChime(soundRef.current);
    speakVoice("Workout complete. Great work.");
  }, [activeSession, addLog, earnedXp, speakVoice]);

  const advanceStep = useCallback(() => {
    const nextIdx = stepIdx + 1;

    if (currentStep?.p === "WORK") {
      triggerXpAnimation();
    }

    if (nextIdx >= steps.length || steps[nextIdx].p === "DONE") {
      finishWorkout();
    } else {
      setStepIdx(nextIdx);
      const st = steps[nextIdx];
      setTimer(st.t || 0);

      if (st.p === "WORK") {
        haptics.medium();
        playHarmonicChime(soundRef.current);
        if (st.rep) {
          speakVoice(`Set ${st.set}: ${st.rep} reps`);
        } else {
          speakVoice(`Set ${st.set}: ${st.t} seconds${st.perSide ? " per side" : ""}`);
        }
      } else if (st.p === "REST") {
        haptics.light();
        playRestChime(soundRef.current);
        speakVoice(`Rest: ${st.t} seconds`);
      }
    }
  }, [currentStep, finishWorkout, speakVoice, stepIdx, steps, triggerXpAnimation]);

  const advanceStepRef = useRef(advanceStep);
  useEffect(() => {
    advanceStepRef.current = advanceStep;
  }, [advanceStep]);

  // Clean countdown timer without calling state transitions inside another state updater
  useEffect(() => {
    if (!activeSession || !isRunning || isDone || showQuitConfirm) return;
    if (!currentStep || currentStep.t <= 0) return;

    const id = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          playCountdownPip(soundRef.current, true);
          haptics.countdown();
          setTimeout(() => advanceStepRef.current(), 0);
          return 0;
        }
        if (prev <= 4) {
          playCountdownPip(soundRef.current, false);
          haptics.countdown();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [activeSession, isRunning, isDone, showQuitConfirm, stepIdx, currentStep]);

  if (!activeSession) return null;

  const isManualRep = currentStep?.p === "WORK" && currentStep?.t === 0;
  const isPrep = currentStep?.p === "prep";
  const isRest = currentStep?.p === "REST";
  const isWork = currentStep?.p === "WORK";
  const targetReps = currentStep?.rep || "10";

  return (
    <div id="sov" className="show" role="dialog" aria-modal="true" aria-label={`Guided workout: ${activeSession.n}`}>
      {/* Top Header Bar */}
      <div className="shd" style={{ background: "rgba(9, 11, 14, 0.96)", gap: "10px" }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="meta-row" style={{ marginBottom: "2px" }}>
            <span style={{ color: "var(--acc)", fontWeight: 700 }}>Active Session</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{activeSession.tag}</span>
          </div>
          <b className="bigt" style={{ fontSize: "15px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>
            {activeSession.n}
          </b>
        </div>

        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexShrink: 0 }}>
          <button
            type="button"
            className="btn gh sm"
            style={{
              minWidth: "40px",
              padding: "0 10px",
              borderColor: sound ? "var(--acc)" : "var(--ln)",
              color: sound ? "var(--acc2)" : "var(--mut)"
            }}
            onClick={() => setSound(!sound)}
            aria-label={sound ? "Mute voice and chimes" : "Unmute voice and chimes"}
            title={sound ? "Sound On" : "Sound Off"}
          >
            {sound ? "Sound On" : "Muted"}
          </button>
          {!isDone && (
            <>
              <button
                type="button"
                className="btn gh sm"
                style={{ minWidth: "40px", padding: "0 10px" }}
                onClick={() => setIsRunning(!isRunning)}
                aria-label={isRunning ? "Pause timer" : "Resume timer"}
              >
                {isRunning ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                className="btn gh sm"
                style={{ minWidth: "40px", padding: "0 10px" }}
                onClick={advanceStep}
                aria-label="Skip step"
              >
                Skip
              </button>
            </>
          )}
          <button
            type="button"
            className="xbtn"
            onClick={() => (isDone ? setActiveSession(null) : setShowQuitConfirm(true))}
            aria-label="Exit workout"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Floating XP Reward Toast */}
      {showXpBadge && (
        <div
          role="status"
          style={{
            position: "fixed",
            top: "68px",
            right: "18px",
            background: "var(--acc)",
            color: "#090b0e",
            padding: "6px 14px",
            borderRadius: "10px",
            fontWeight: 800,
            fontSize: "13px",
            zIndex: 1100
          }}
        >
          +25 XP
        </div>
      )}

      {/* Main Arena */}
      <div className="sbd">
        {/* Left: Video / Artwork + Exercise Bar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "100%" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "16 / 9",
              background: "#06080b",
              borderRadius: "16px",
              overflow: "hidden",
              border: `1.5px solid ${isWork ? "var(--acc)" : isRest ? "var(--ok)" : "var(--warn)"}`
            }}
          >
            {viewMode === "video" && media.video ? (
              <video
                ref={videoRef}
                key={media.video}
                src={media.video}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block"
                }}
              />
            ) : (
              <img
                src={media.img}
                alt={currentStep?.x || "Exercise reference"}
                referrerPolicy="no-referrer"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block"
                }}
              />
            )}

            {/* Video Top Controls */}
            <div
              style={{
                position: "absolute",
                top: "10px",
                left: "10px",
                right: "10px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <span
                style={{
                  background: isWork ? "var(--acc)" : isRest ? "var(--ok)" : "var(--warn)",
                  color: "#090b0e",
                  padding: "4px 10px",
                  borderRadius: "8px",
                  fontSize: "11px",
                  fontWeight: 800
                }}
              >
                {isDone ? "Completed" : isPrep ? "Get Ready" : isWork ? "Work" : "Rest"}
              </span>

              <div style={{ display: "flex", gap: "4px", background: "rgba(9,11,14,0.8)", padding: "3px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
                <button
                  type="button"
                  onClick={() => setViewMode("video")}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                    background: viewMode === "video" ? "var(--acc)" : "transparent",
                    color: viewMode === "video" ? "#090b0e" : "var(--mut)"
                  }}
                >
                  Video
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("artwork")}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                    background: viewMode === "artwork" ? "var(--acc)" : "transparent",
                    color: viewMode === "artwork" ? "#090b0e" : "var(--mut)"
                  }}
                >
                  Artwork
                </button>
              </div>
            </div>
          </div>

          {/* Exercise Info Bar (never clipped on mobile) */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              background: "var(--p)",
              padding: "12px 14px",
              borderRadius: "12px",
              border: "1px solid var(--ln)"
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span className="cali-acc" style={{ fontSize: "11px", display: "block" }}>
                {isDone ? "Session Complete" : isRest ? "Up Next" : "Current Movement"}
              </span>
              <b style={{ color: "var(--tx)", display: "block", fontSize: "16px" }}>
                {isDone ? activeSession.n : currentStep?.x}
              </b>
            </div>
            <span className="mut mono-num" style={{ fontSize: "12.5px", fontWeight: 700, whiteSpace: "nowrap" }}>
              {currentStep?.set ? `Set ${currentStep.set} / ${currentStep.sets}` : isDone ? "Done" : "Prep"}
            </span>
          </div>
        </div>

        {/* Right: Active HUD */}
        <div style={{ width: "100%" }}>
          {isDone ? (
            <div className="card" style={{ textAlign: "center", padding: "24px 20px" }}>
              <span style={{ color: "var(--ok)", fontWeight: 700, fontSize: "12px", letterSpacing: "0.08em" }}>
                SESSION COMPLETE
              </span>
              <h2 style={{ fontSize: "26px", margin: "6px 0 6px" }}>Workout Logged</h2>
              <p className="mut sm" style={{ marginBottom: "10px" }}>
                Your volume and streak have been updated.
              </p>
              <div className="mono-num" style={{ fontSize: "16px", fontWeight: 800, color: "var(--acc)" }}>
                +{earnedXp + 50} XP Earned
              </div>

              {trainedSkills.length > 0 && (
                <div
                  style={{
                    marginTop: "18px",
                    background: "var(--p2)",
                    border: "1px solid var(--ln)",
                    borderRadius: "14px",
                    padding: "14px",
                    textAlign: "left"
                  }}
                >
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--acc2)", marginBottom: "10px" }}>
                    Skills Trained Today
                  </div>

                  {trainedSkills.map((s) => {
                    const userLevels = skills[s.id] || [];
                    const doneCount = userLevels.filter(Boolean).length;
                    const isAllDone = doneCount >= s.lv.length;
                    const currentMilestone = !isAllDone ? s.lv[doneCount] : null;

                    return (
                      <div
                        key={s.id}
                        style={{
                          padding: "10px",
                          marginTop: "8px",
                          borderRadius: "10px",
                          background: "var(--p)",
                          border: "1px solid var(--ln)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          flexWrap: "wrap"
                        }}
                      >
                        <div style={{ flex: 1, minWidth: "150px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <b style={{ fontSize: "13.5px" }}>{s.n}</b>
                            <span className="mut mono-num" style={{ fontSize: "11.5px" }}>
                              Lv{doneCount}/{s.lv.length}
                            </span>
                          </div>
                          {currentMilestone && (
                            <div className="mut" style={{ fontSize: "12px", marginTop: "3px" }}>
                              Next: <b style={{ color: "var(--tx)" }}>Lv{doneCount + 1} · {currentMilestone[0]}</b>
                            </div>
                          )}
                          {isAllDone && (
                            <div style={{ fontSize: "12px", color: "var(--ok)", marginTop: "3px" }}>
                              Tree 100% mastered
                            </div>
                          )}
                        </div>

                        {!isAllDone && (
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => advanceSkill(s.id)}
                          >
                            Advance Lv{doneCount + 1}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "18px" }}>
                <button type="button" className="btn" style={{ width: "100%" }} onClick={() => setShowFlexCard(true)}>
                  Share Flex Card
                </button>
                <button
                  type="button"
                  className="btn gh"
                  style={{ width: "100%" }}
                  onClick={() => setActiveSession(null)}
                >
                  Done & Return
                </button>
              </div>
            </div>
          ) : isPrep ? (
            <div className="card" style={{ borderColor: "rgba(251, 191, 36, 0.5)", textAlign: "center", padding: "24px 20px" }}>
              <span className="ph prep">Prepare Your Space</span>
              <div className="clk" style={{ color: "var(--warn)", margin: "12px 0" }}>
                {timer}
              </div>
              <p style={{ fontSize: "15px", fontWeight: 600 }}>
                First up: <span style={{ color: "var(--acc2)" }}>{currentStep?.target}</span> · {currentStep?.x}
              </p>
              <button type="button" className="btn" style={{ marginTop: "18px", width: "100%" }} onClick={advanceStep}>
                Start Right Now
              </button>
            </div>
          ) : isWork ? (
            <div className="card" style={{ borderColor: "rgba(255, 107, 44, 0.55)", textAlign: "center", padding: "22px 20px" }}>
              {isManualRep ? (
                <>
                  <span className="ph WORK">Set {currentStep?.set} of {currentStep?.sets}</span>
                  <h2 style={{ fontSize: "clamp(26px, 5vw, 38px)", fontWeight: 900, margin: "8px 0 4px" }}>
                    {targetReps} Reps
                  </h2>
                  <p className="mut sm">Control every rep with strict form</p>
                </>
              ) : (
                <>
                  <span className="ph WORK">
                    Hold · Set {currentStep?.set} of {currentStep?.sets}
                    {currentStep?.perSide ? " (Per Side)" : ""}
                  </span>
                  <div className="clk" style={{ color: "var(--acc)", margin: "8px 0 4px" }}>
                    {timer}s
                  </div>
                  {currentStep?.perSide && (
                    <p className="mut sm">Complete {currentStep.t}s on each side before resting</p>
                  )}
                </>
              )}

              {/* Form Cues */}
              <div
                style={{
                  textAlign: "left",
                  background: "var(--p2)",
                  padding: "12px 14px",
                  borderRadius: "12px",
                  margin: "16px 0 18px",
                  border: "1px solid var(--ln)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px"
                }}
              >
                {currentStep?.cues?.slice(0, 3).map((cue, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "flex-start", fontSize: "13px" }}>
                    <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                    <span>{cue}</span>
                  </div>
                ))}
              </div>

              {isManualRep ? (
                <button
                  type="button"
                  className="btn"
                  style={{ width: "100%", minHeight: "52px", fontSize: "15px", background: "var(--ok)", color: "#090b0e" }}
                  onClick={advanceStep}
                >
                  Finished Set → Start Rest
                </button>
              ) : (
                <button type="button" className="btn gh" style={{ width: "100%" }} onClick={advanceStep}>
                  Finish Hold Early & Rest
                </button>
              )}
            </div>
          ) : (
            <div className="card" style={{ borderColor: "rgba(52, 211, 153, 0.45)", textAlign: "center", padding: "24px 20px" }}>
              <span className="ph REST">Rest & Recover</span>
              <div className="clk" style={{ color: "var(--ok)", margin: "10px 0 6px" }}>
                {timer}s
              </div>
              <p className="mut sm" style={{ marginBottom: "18px" }}>
                Up next: <b style={{ color: "var(--tx)" }}>{currentStep?.x}</b> (Set {currentStep?.set} of {currentStep?.sets})
              </p>
              <button type="button" className="btn" style={{ width: "100%" }} onClick={advanceStep}>
                Skip Rest & Continue
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Exercise Flow Bar */}
      <div className="chipsrow" aria-label="Workout sequence">
        {activeSession.ex.map((e, i) => {
          const exObj = EXDB.find((item) => item.id === e.x) || { n: e.x };
          const isCurrent = currentStep?.ci === i && !isDone;
          const isCompleted = (currentStep?.ci > i && !isPrep) || isDone;
          return (
            <span key={i} className={`chip ${isCurrent ? "cur" : ""} ${isCompleted ? "done" : ""}`}>
              {exObj.n} ×{e.s}
            </span>
          );
        })}
      </div>

      {/* Quit Confirm Modal */}
      {showQuitConfirm && (
        <div className="ov show" style={{ zIndex: 1200 }} onClick={(e) => e.target === e.currentTarget && setShowQuitConfirm(false)}>
          <div className="sheet" style={{ maxWidth: "380px", textAlign: "center" }}>
            <h3 style={{ fontSize: "20px" }}>End Guided Session?</h3>
            <p className="mut sm" style={{ margin: "8px 0 20px" }}>
              Unfinished workout progress will not be logged.
            </p>
            <div className="grid g2" style={{ gap: "10px" }}>
              <button type="button" className="btn gh" onClick={() => setShowQuitConfirm(false)}>
                Keep Training
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: "var(--danger)", color: "#090b0e" }}
                onClick={() => {
                  setShowQuitConfirm(false);
                  setActiveSession(null);
                }}
              >
                Quit Session
              </button>
            </div>
          </div>
        </div>
      )}

      <FlexCardModal
        isOpen={showFlexCard}
        onClose={() => setShowFlexCard(false)}
        data={{
          title: activeSession?.n || "Training Session",
          streak: getStreak ? getStreak() : 1,
          mins: completedMins,
          xp: earnedXp + 50,
          masteryPct: getSkillsPct ? getSkillsPct() : 0
        }}
      />
    </div>
  );
}
