"use client";
import React, { useState, useRef, useEffect } from "react";
import { EXDB } from "@/data/db";
import { getMuscleMapForExercise } from "@/lib/fitnessLogic";

const LOCAL_VIDEOS = {
  pushup: "/videos/pushup.mp4",
  diamond: "/videos/diamond.mp4",
  pike: "/videos/pike.mp4",
  dip: "/videos/dip.mp4",
  pullup: "/videos/pullup.mp4",
  chinup: "/videos/chinup.mp4",
  negpull: "/videos/pullup.mp4",
  exppull: "/videos/pullup.mp4",
  scap: "/videos/scap.mp4",
  row: "/videos/row.mp4",
  muscleup: "/videos/muscleup.mp4",
  hstand: "/videos/hstand.mp4",
  hspu: "/videos/hstand.mp4",
  planche: "/videos/planche.mp4",
  frontlev: "/videos/flev.mp4",
  flev: "/videos/flev.mp4",
  lsit: "/videos/lsit.mp4",
  legraise: "/videos/legraise.mp4",
  rollout: "/videos/rollout.mp4",
  hollow: "/videos/hollow.mp4",
  squat: "/videos/squat.mp4",
  squatbb: "/videos/squat.mp4",
  bulg: "/videos/bulg.mp4",
  pistol: "/videos/pistol.mp4",
  nordic: "/videos/nordic.mp4",
  calf: "/videos/calf.mp4",
  bench: "/videos/bench.mp4",
  ohp: "/videos/ohp.mp4",
  dead: "/videos/dead.mp4",
  sprint: "/videos/burpee.mp4",
  burpee: "/videos/burpee.mp4",
  kb: "/videos/kb.mp4",
  run: "/videos/rope.mp4",
  rope: "/videos/rope.mp4",
  shadow: "/videos/burpee.mp4",
  plank: "/videos/plank.mp4",
  sidep: "/videos/sidep.mp4",
  wrist: "/videos/wrist.mp4",
  dloc: "/videos/dloc.mp4",
  dog: "/videos/dog.mp4",
  default: "/videos/pullup.mp4"
};

export default function ExerciseVideoPlayer({ exerciseId, exerciseName }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showOverlay, setShowOverlay] = useState(true);

  const videoSrc = LOCAL_VIDEOS[exerciseId] || LOCAL_VIDEOS.default;
  const muscles = getMuscleMapForExercise(exerciseId, EXDB);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.playbackRate = playbackRate;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
      setCurrentTime(0);
    }
  }, [videoSrc]);

  const handlePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const handleSpeedChange = (speed) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  return (
    <div style={{ marginTop: "14px", background: "var(--p2)", border: "1px solid var(--ln)", borderRadius: "14px", padding: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
        <div>
          <b style={{ fontSize: "14px", color: "var(--tx)", display: "block" }}>
            HD Loop & Slow-Mo Analysis
          </b>
          <span className="mut" style={{ fontSize: "12px", display: "block" }}>
            {exerciseName ? `${exerciseName} · ` : ""}Scrub frame-by-frame or slow to 0.25x
          </span>
        </div>

        <button
          type="button"
          className={`btn sm ${showOverlay ? "" : "gh"}`}
          onClick={() => setShowOverlay(!showOverlay)}
        >
          {showOverlay ? "Hide Form HUD" : "Show Form HUD"}
        </button>
      </div>

      {/* Video Viewport */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          background: "#06080b",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid var(--ln)"
        }}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          loop
          muted
          autoPlay
          playsInline
          preload="metadata"
          onTimeUpdate={handleTimeUpdate}
          aria-label={`${exerciseName || exerciseId} exercise video demonstration`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block"
          }}
        />

        {showOverlay && (
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              right: "10px",
              display: "flex",
              justifyContent: "space-between",
              gap: "8px",
              pointerEvents: "none"
            }}
          >
            <span
              style={{
                background: "rgba(9, 11, 14, 0.84)",
                border: "1px solid var(--ln)",
                borderRadius: "8px",
                padding: "4px 10px",
                fontSize: "11px",
                color: "var(--ok)",
                fontWeight: 600
              }}
            >
              Full Rep Cycle · {playbackRate}x
            </span>
            <span
              style={{
                background: "rgba(9, 11, 14, 0.84)",
                border: "1px solid var(--ln)",
                borderRadius: "8px",
                padding: "4px 10px",
                fontSize: "11px",
                color: "var(--acc2)",
                fontWeight: 600
              }}
            >
              Controlled Tempo
            </span>
          </div>
        )}
      </div>

      {/* Video Control Deck */}
      <div
        style={{
          marginTop: "10px",
          background: "var(--p)",
          border: "1px solid var(--ln)",
          borderRadius: "12px",
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "10px"
        }}
      >
        <input
          type="range"
          min="0"
          max={duration || 2}
          step="0.01"
          value={currentTime}
          onChange={handleSeek}
          aria-label="Seek video timeline"
          style={{
            width: "100%",
            accentColor: "var(--acc)",
            height: "6px",
            cursor: "pointer"
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn sm"
              onClick={handlePlayPause}
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>

            <div style={{ display: "flex", gap: "4px", background: "var(--bg)", padding: "3px", borderRadius: "8px", border: "1px solid var(--ln)" }}>
              {[0.25, 0.5, 1.0, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleSpeedChange(speed)}
                  style={{
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "11.5px",
                    fontWeight: 700,
                    background: playbackRate === speed ? "var(--acc)" : "transparent",
                    color: playbackRate === speed ? "#090b0e" : "var(--mut)"
                  }}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          <span className="mut mono-num" style={{ fontSize: "12px" }}>
            {currentTime.toFixed(1)}s / {duration ? duration.toFixed(1) : "2.0"}s
          </span>
        </div>
      </div>

      {/* Accurate Target Muscle Activation */}
      <div className="grid g2" style={{ marginTop: "12px", gap: "10px" }}>
        <div style={{ padding: "12px", borderRadius: "12px", background: "var(--p)", border: "1px solid var(--ln)" }}>
          <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--acc)", display: "block", marginBottom: "6px" }}>
            Primary Movers
          </span>
          <div style={{ fontSize: "13px", color: "var(--tx)", lineHeight: 1.5 }}>
            {muscles.primary.join(" · ")}
          </div>
        </div>

        <div style={{ padding: "12px", borderRadius: "12px", background: "var(--p)", border: "1px solid var(--ln)" }}>
          <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--ok)", display: "block", marginBottom: "6px" }}>
            Secondary Stabilizers
          </span>
          <div style={{ fontSize: "13px", color: "var(--tx)", lineHeight: 1.5 }}>
            {muscles.secondary.join(" · ")}
          </div>
        </div>
      </div>
    </div>
  );
}
