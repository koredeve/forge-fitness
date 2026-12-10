"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { SKILLS, EXDB } from "@/data/db";

export default function AuthModal({
  isOpen,
  onClose,
  defaultMode = "signin",
  subtitle = "Sign in to sync your streaks, track skill mastery, and save custom routines."
}) {
  const { login, signup, loginWithGoogle } = useAuth();
  const [isSignUp, setIsSignUp] = useState(defaultMode === "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const openKey = `${isOpen}:${defaultMode}`;
  const [prevOpenKey, setPrevOpenKey] = useState(openKey);
  if (openKey !== prevOpenKey) {
    setPrevOpenKey(openKey);
    if (isOpen) {
      setIsSignUp(defaultMode === "signup");
      setError("");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      onClose();
    } catch (err) {
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setError("Invalid email or password. Please check and try again.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("An account already exists with this email. Please sign in.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError(err.message || "Failed to authenticate. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      if (err.code === "auth/unauthorized-domain") {
        setError("This domain is not authorized for Google Sign-In in Firebase Console. Use Email/Password or add this domain in Firebase Auth settings.");
      } else if (err.code === "auth/popup-closed-by-user" || err.code === "auth/popup-blocked") {
        setError("Google sign-in popup was closed or blocked. Try again or use Email/Password.");
      } else if (err.code === "auth/operation-not-allowed" || err.code === "auth/configuration-not-found") {
        setError("Google Sign-In is not enabled in Firebase Authentication yet.");
      } else {
        setError(err.message || "Google sign-in failed. Please try Email/Password.");
      }
    } finally {
      const isMobile = typeof window !== "undefined" && /Android|webOS|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isMobile) {
        setLoading(false);
      }
    }
  };

  return (
    <div
      className="ov show"
      style={{ zIndex: 999 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={isSignUp ? "Create account" : "Sign in"}
    >
      <div className="sheet" style={{ maxWidth: "420px", padding: "26px 22px" }}>
        <button
          type="button"
          className="xbtn"
          onClick={onClose}
          aria-label="Close sign in dialog"
          style={{ position: "absolute", top: "16px", right: "16px" }}
        >
          ✕
        </button>

        <div style={{ textAlign: "center", marginBottom: "18px" }}>
          <div className="logo" style={{ fontSize: "22px", marginBottom: "6px" }}>
            FORGE HIM<i>.</i>
          </div>
          <h3 style={{ fontSize: "20px", fontWeight: 800 }}>
            {isSignUp ? "Create Your Account" : "Welcome Back"}
          </h3>
          <p className="mut sm" style={{ marginTop: "4px", fontSize: "13px" }}>
            {subtitle}
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            background: "var(--bg)",
            padding: "4px",
            borderRadius: "10px",
            marginBottom: "16px",
            border: "1px solid var(--ln)"
          }}
        >
          <button
            type="button"
            onClick={() => {
              setIsSignUp(false);
              setError("");
            }}
            style={{
              minHeight: "38px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "13px",
              background: !isSignUp ? "var(--p2)" : "transparent",
              color: !isSignUp ? "var(--tx)" : "var(--mut)",
              border: !isSignUp ? "1px solid var(--ln)" : "1px solid transparent"
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignUp(true);
              setError("");
            }}
            style={{
              minHeight: "38px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "13px",
              background: isSignUp ? "var(--p2)" : "transparent",
              color: isSignUp ? "var(--tx)" : "var(--mut)",
              border: isSignUp ? "1px solid var(--ln)" : "1px solid transparent"
            }}
          >
            Create Account
          </button>
        </div>

        {isSignUp && (
          <div
            style={{
              marginBottom: "16px",
              padding: "12px",
              background: "rgba(255, 107, 44, 0.1)",
              border: "1px solid rgba(255, 107, 44, 0.4)",
              borderRadius: "12px",
              fontSize: "12.5px",
              lineHeight: 1.4
            }}
          >
            <b style={{ color: "var(--acc2)", display: "block" }}>7-Day PRO Trial Included</b>
            <span className="mut">
              Unlock all {SKILLS.length} skill trees, {EXDB.length} video breakdowns, and programs automatically. No card needed.
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              background: "rgba(248, 113, 113, 0.12)",
              border: "1px solid rgba(248, 113, 113, 0.4)",
              color: "#fca5a5",
              padding: "10px 12px",
              borderRadius: "10px",
              fontSize: "12.5px",
              marginBottom: "14px",
              lineHeight: 1.45
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="f">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="f">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn" disabled={loading} style={{ width: "100%", marginTop: "4px" }}>
            {loading ? "Please wait..." : isSignUp ? "Create Free Account" : "Sign In"}
          </button>
        </form>

        <div style={{ display: "flex", alignItems: "center", margin: "16px 0", gap: "10px" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--ln)" }} />
          <span className="mut" style={{ fontSize: "11.5px" }}>or continue with</span>
          <div style={{ flex: 1, height: "1px", background: "var(--ln)" }} />
        </div>

        <button
          type="button"
          className="btn gh"
          onClick={handleGoogle}
          disabled={loading}
          style={{ width: "100%", gap: "10px" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z" />
            <path fill="#FBBC05" d="M5.6 14.8c-.3-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z" />
          </svg>
          {loading ? "Connecting..." : "Continue with Google"}
        </button>
      </div>
    </div>
  );
}
