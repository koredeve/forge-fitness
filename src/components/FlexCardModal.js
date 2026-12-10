"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFitness } from "@/context/FitnessContext";
import { haptics } from "@/lib/haptics";

export default function FlexCardModal({ isOpen, onClose, data }) {
  const { user } = useAuth();
  const { showToast } = useFitness();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const athleteName = data?.athleteName || user?.displayName || user?.email?.split("@")[0] || "FORGE Athlete";
  const title = data?.title || "Training Session";
  const streak = data?.streak ?? 0;
  const mins = data?.mins ?? 0;
  const xp = data?.xp ?? 50;
  const masteryPct = data?.masteryPct ?? 0;
  const dateStr = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  // Generate high-resolution 1080x1920 story card canvas
  const drawCanvas = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");

    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
    bgGrad.addColorStop(0, "#14181f");
    bgGrad.addColorStop(0.5, "#090b0e");
    bgGrad.addColorStop(1, "#050608");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    const radialGrad = ctx.createRadialGradient(540, 600, 50, 540, 600, 600);
    radialGrad.addColorStop(0, "rgba(255, 107, 44, 0.2)");
    radialGrad.addColorStop(1, "rgba(255, 107, 44, 0)");
    ctx.fillStyle = radialGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = "rgba(255, 107, 44, 0.4)";
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 60, 960, 1800);

    ctx.font = "900 70px Archivo, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("FORGE", 120, 180);

    ctx.fillStyle = "#ff6b2c";
    ctx.fillText("HIM", 380, 180);

    ctx.font = "700 26px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
    ctx.fillText("CALISTHENICS FIRST · HYBRID ALWAYS", 120, 230);

    ctx.font = "600 26px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.textAlign = "right";
    ctx.fillText(dateStr, 960, 180);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 270);
    ctx.lineTo(960, 270);
    ctx.stroke();

    ctx.font = "800 26px sans-serif";
    ctx.fillStyle = "#ff944d";
    ctx.fillText("TRAINING SUMMARY", 120, 500);

    ctx.font = "900 66px Archivo, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(title, 120, 590);

    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fillRect(120, 660, 840, 106);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.strokeRect(120, 660, 840, 106);

    ctx.font = "700 34px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(athleteName, 155, 725);

    const statBoxes = [
      { label: "DAILY STREAK", val: `${streak} Days`, col: "#ff6b2c" },
      { label: "MAT TIME", val: `${mins} Mins`, col: "#60a5fa" },
      { label: "XP EARNED", val: `+${xp} XP`, col: "#fbbf24" },
      { label: "MASTERY", val: `${masteryPct}%`, col: "#34d399" }
    ];

    statBoxes.forEach((st, idx) => {
      const bx = 120 + (idx % 2) * 440;
      const by = 830 + Math.floor(idx / 2) * 250;

      ctx.fillStyle = "rgba(17, 21, 27, 0.9)";
      ctx.fillRect(bx, by, 400, 210);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 400, 210);

      ctx.font = "700 22px sans-serif";
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillText(st.label, bx + 32, by + 76);

      ctx.font = "900 50px Archivo, sans-serif";
      ctx.fillStyle = st.col;
      ctx.fillText(st.val, bx + 32, by + 150);
    });

    ctx.fillStyle = "rgba(255, 107, 44, 0.08)";
    ctx.fillRect(120, 1410, 840, 170);
    ctx.strokeStyle = "rgba(255, 107, 44, 0.3)";
    ctx.strokeRect(120, 1410, 840, 170);

    ctx.font = "700 32px sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Your body is the barbell.", 160, 1485);
    ctx.fillText("Master bodyweight physics.", 160, 1535);

    ctx.font = "700 28px sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.textAlign = "center";
    ctx.fillText("forgehim.vercel.app", 540, 1770);

    return canvas;
  };

  const handleDownload = () => {
    haptics.light();
    setIsGenerating(true);
    try {
      const canvas = drawCanvas();
      const link = document.createElement("a");
      link.download = `FORGEHIM_${title.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Flex card downloaded");
      haptics.success();
    } catch (e) {
      console.error(e);
      showToast("Failed to generate image.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShare = async () => {
    haptics.light();
    setIsGenerating(true);
    try {
      const canvas = drawCanvas();
      canvas.toBlob(async (blob) => {
        if (!blob) {
          showToast("Share failed.");
          setIsGenerating(false);
          return;
        }

        const file = new File([blob], "FORGEHIM_Progress.png", { type: "image/png" });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `FORGE HIM · ${title}`,
            text: `Completed ${title} on FORGE HIM. Streak: ${streak} days · Mastery: ${masteryPct}%`
          });
          haptics.success();
        } else if (navigator.share) {
          await navigator.share({
            title: `FORGE HIM · ${title}`,
            text: `Completed ${title} on FORGE HIM. Streak: ${streak} days · Mastery: ${masteryPct}%`,
            url: "https://forgehim.vercel.app"
          });
          haptics.success();
        } else {
          await navigator.clipboard.writeText(
            `FORGE HIM · ${title} — Streak: ${streak} days, Mastery: ${masteryPct}% (https://forgehim.vercel.app)`
          );
          showToast("Summary copied to clipboard");
          haptics.success();
        }
        setIsGenerating(false);
      });
    } catch (e) {
      console.error(e);
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="ov show"
      role="dialog"
      aria-modal="true"
      aria-label="Athlete Flex Card"
      style={{ zIndex: 1300 }}
      onClick={onClose}
    >
      <div
        className="sheet"
        style={{
          maxWidth: "420px",
          textAlign: "center",
          borderColor: "rgba(255, 107, 44, 0.45)"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <b style={{ fontSize: "14px", color: "var(--acc)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Athlete Flex Card
          </b>
          <button type="button" className="xbtn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Visual Story Preview */}
        <div
          style={{
            background: "linear-gradient(135deg, var(--p2) 0%, var(--bg) 100%)",
            border: "1px solid rgba(255, 107, 44, 0.4)",
            borderRadius: "16px",
            padding: "20px",
            textAlign: "left",
            marginBottom: "18px"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "20px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-display), sans-serif" }}>
              FORGE <span style={{ color: "var(--acc)" }}>HIM</span>
            </span>
            <span style={{ fontSize: "11px", color: "var(--mut)" }}>{dateStr}</span>
          </div>

          <div style={{ margin: "16px 0 12px" }}>
            <span className="cali-acc" style={{ fontSize: "10.5px" }}>
              TRAINING SUMMARY
            </span>
            <h2 style={{ fontSize: "21px", color: "#fff", margin: "4px 0 2px" }}>{title}</h2>
            <span className="mut sm">{athleteName}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "14px" }}>
            <div style={{ background: "var(--bg)", padding: "10px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block" }}>STREAK</span>
              <b className="mono-num" style={{ fontSize: "16px", color: "var(--acc)" }}>
                {streak} Days
              </b>
            </div>
            <div style={{ background: "var(--bg)", padding: "10px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block" }}>MAT TIME</span>
              <b className="mono-num" style={{ fontSize: "16px", color: "#60a5fa" }}>
                {mins} Mins
              </b>
            </div>
            <div style={{ background: "var(--bg)", padding: "10px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block" }}>XP EARNED</span>
              <b className="mono-num" style={{ fontSize: "16px", color: "var(--warn)" }}>
                +{xp} XP
              </b>
            </div>
            <div style={{ background: "var(--bg)", padding: "10px", borderRadius: "10px", border: "1px solid var(--ln)" }}>
              <span style={{ fontSize: "10.5px", color: "var(--mut)", display: "block" }}>MASTERY</span>
              <b className="mono-num" style={{ fontSize: "16px", color: "var(--ok)" }}>
                {masteryPct}%
              </b>
            </div>
          </div>

          <div style={{ marginTop: "14px", borderTop: "1px solid var(--ln)", paddingTop: "10px", textAlign: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--mut)" }}>
              forgehim.vercel.app · Your Body Is The Barbell
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button type="button" className="btn" style={{ width: "100%" }} onClick={handleShare} disabled={isGenerating}>
            {isGenerating ? "Preparing..." : "Share Summary"}
          </button>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <button type="button" className="btn gh" onClick={handleDownload} disabled={isGenerating}>
              Download PNG
            </button>
            <button type="button" className="btn gh" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
