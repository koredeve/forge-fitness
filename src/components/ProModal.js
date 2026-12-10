"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { SKILLS, EXDB, PROGRAMS } from "@/data/db";
import AuthModal from "./AuthModal";

export default function ProModal({ isOpen, onClose, featureName }) {
  const { user, isPro, trialClaimed, claimFreeTrial } = useAuth();
  const [selectedTier, setSelectedTier] = useState("annual");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isClaimingTrial, setIsClaimingTrial] = useState(false);
  const [notice, setNotice] = useState("");
  const [prevOpen, setPrevOpen] = useState(isOpen);

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen);
    if (isOpen) {
      setNotice("");
      setSuccess(false);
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

  const handleClaimTrial = async () => {
    setNotice("");
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setIsClaimingTrial(true);
    try {
      await claimFreeTrial();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1800);
    } catch (err) {
      setNotice(err.message || "Could not activate the 7-day free trial.");
    } finally {
      setIsClaimingTrial(false);
    }
  };

  const handleCheckoutPreview = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setNotice(
      !trialClaimed
        ? "Online billing (Stripe Checkout) is being connected. Activate your free 7-day PRO pass above to unlock everything immediately."
        : "Online billing (Stripe Checkout) is being connected. Your trial or invite pass controls PRO access until checkout goes live."
    );
  };

  return (
    <>
      <div
        className="ov show"
        style={{ zIndex: 220 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
        role="dialog"
        aria-modal="true"
        aria-label="FORGE PRO membership options"
      >
        <div
          className="sheet"
          style={{
            maxWidth: "480px",
            textAlign: "center",
            borderColor: "rgba(255, 107, 44, 0.55)"
          }}
        >
          <button
            type="button"
            className="xbtn"
            onClick={onClose}
            aria-label="Close PRO dialog"
            style={{ position: "absolute", top: "16px", right: "16px" }}
          >
            ✕
          </button>

          {success ? (
            <div style={{ padding: "28px 10px" }}>
              <h3 style={{ fontSize: "24px", color: "var(--ok)", margin: "0 0 8px" }}>
                7-Day FORGE PRO Activated
              </h3>
              <p className="mut sm">
                All {SKILLS.length} skill ladders, {EXDB.length} exercise breakdowns, and all {PROGRAMS.length} structured programs are unlocked.
              </p>
            </div>
          ) : (
            <>
              <span className="cali-acc">FORGE PRO</span>
              <h3 style={{ fontSize: "23px", margin: "6px 0 6px", fontWeight: 900 }}>
                Unlock {featureName || "Elite Calisthenics"}
              </h3>
              <p className="mut sm" style={{ marginBottom: "16px" }}>
                Full progression trees, advanced programs, and cross-device cloud sync.
              </p>

              {/* Benefits */}
              <div
                style={{
                  textAlign: "left",
                  background: "var(--p2)",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  border: "1px solid var(--ln)",
                  marginBottom: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  fontSize: "13px"
                }}
              >
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                  <span>All {SKILLS.length} Calisthenics Skill Trees (Planche, Muscle-Up, Handstand, Front Lever, Nordic)</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                  <span>All {PROGRAMS.length} Multi-Week Programs (Foundation 30, Strength Builder, Hybrid Athlete)</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                  <span>{EXDB.length} Slow-Mo HD Video Breakdowns & Cloud Firestore Sync</span>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ok)", fontWeight: 700 }} aria-hidden="true">✓</span>
                  <span>Personal Record Benchmarking & Custom Routine Sync</span>
                </div>
              </div>

              {/* 7-Day Free Trial */}
              {!isPro && !trialClaimed && (
                <div
                  style={{
                    marginBottom: "16px",
                    padding: "14px",
                    background: "rgba(255, 107, 44, 0.1)",
                    border: "1px solid rgba(255, 107, 44, 0.45)",
                    borderRadius: "14px",
                    textAlign: "left"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <b style={{ color: "var(--acc2)", fontSize: "14px" }}>7-Day Free Trial</b>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--tx)" }}>No card required</span>
                  </div>
                  <p className="mut" style={{ margin: "0 0 12px", fontSize: "12.5px" }}>
                    Try every skill ladder and advanced program free for 7 full days.
                  </p>
                  <button
                    type="button"
                    className="btn"
                    style={{ width: "100%" }}
                    disabled={isClaimingTrial}
                    onClick={handleClaimTrial}
                  >
                    {isClaimingTrial
                      ? "Activating Pass..."
                      : user
                      ? "Start 7-Day Free Trial"
                      : "Sign Up for 7-Day Free Trial"}
                  </button>
                </div>
              )}

              {/* Plan Tier Selector */}
              <div className="grid g2" style={{ gap: "10px", marginBottom: "14px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTier("annual");
                    setNotice("");
                  }}
                  style={{
                    padding: "14px 12px",
                    borderRadius: "12px",
                    textAlign: "left",
                    border: `1.5px solid ${selectedTier === "annual" ? "var(--acc)" : "var(--ln)"}`,
                    background: selectedTier === "annual" ? "rgba(255, 107, 44, 0.1)" : "var(--p2)"
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--acc2)", display: "block" }}>
                    Annual · Save 38%
                  </span>
                  <b className="mono-num" style={{ display: "block", fontSize: "21px", marginTop: "4px" }}>$59.99</b>
                  <span className="mut" style={{ fontSize: "11.5px" }}>/ year ($4.99/mo)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedTier("monthly");
                    setNotice("");
                  }}
                  style={{
                    padding: "14px 12px",
                    borderRadius: "12px",
                    textAlign: "left",
                    border: `1.5px solid ${selectedTier === "monthly" ? "var(--acc)" : "var(--ln)"}`,
                    background: selectedTier === "monthly" ? "rgba(255, 107, 44, 0.1)" : "var(--p2)"
                  }}
                >
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--mut)", display: "block" }}>
                    Monthly
                  </span>
                  <b className="mono-num" style={{ display: "block", fontSize: "21px", marginTop: "4px" }}>$7.99</b>
                  <span className="mut" style={{ fontSize: "11.5px" }}>/ month</span>
                </button>
              </div>

              {notice && (
                <div
                  role="status"
                  style={{
                    textAlign: "left",
                    background: "rgba(251, 191, 36, 0.1)",
                    border: "1px solid rgba(251, 191, 36, 0.35)",
                    color: "#fde68a",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                    lineHeight: 1.45
                  }}
                >
                  {notice}
                </div>
              )}

              <button
                type="button"
                className="btn gh"
                style={{ width: "100%" }}
                onClick={handleCheckoutPreview}
              >
                {user
                  ? `Checkout Coming Soon (${selectedTier === "annual" ? "$59.99/yr" : "$7.99/mo"})`
                  : "Sign In to Manage Membership"}
              </button>

              <span className="mut" style={{ display: "block", marginTop: "10px", fontSize: "11.5px" }}>
                Cancel anytime · Secure billing via Stripe launching soon
              </span>
            </>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultMode="signup"
        subtitle="Create a free account to activate your 7-day FORGE PRO trial."
      />
    </>
  );
}
