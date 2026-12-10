"use client";
import React from "react";

const TOON_MAP = {
  pullup: "/illustrations/pullup.jpg",
  dip: "/illustrations/pullup.jpg",
  muscleup: "/illustrations/muscleup.jpg",
  planche: "/illustrations/planche.jpg",
  hstand: "/illustrations/hstand.jpg",
  flev: "/illustrations/flev.jpg",
  pistol: "/illustrations/pistol.jpg",
  nordic: "/illustrations/pistol.jpg",
  lsit: "/illustrations/lsit.jpg"
};

export default function SkillTreeVisual({ skillId, label, active = true }) {
  const imgSrc = TOON_MAP[skillId] || "/illustrations/pullup.jpg";

  return (
    <div
      style={{
        width: "58px",
        height: "58px",
        borderRadius: "12px",
        overflow: "hidden",
        border: active ? "1px solid rgba(255, 107, 44, 0.55)" : "1px solid var(--ln-strong)",
        flexShrink: 0,
        position: "relative",
        background: "#090b0e"
      }}
    >
      <img
        src={imgSrc}
        alt={label || skillId}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  );
}
