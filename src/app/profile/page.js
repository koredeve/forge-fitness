"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useFitness } from "@/context/FitnessContext";
import { SKILLS, TESTS, CATS } from "@/data/db";
import AuthGate from "@/components/AuthGate";
import FlexCardModal from "@/components/FlexCardModal";
import Link from "next/link";

export default function ProfilePage() {
  const {
    user,
    logout,
    isPro,
    isAdmin,
    proPassInfo,
    openProModal,
    grantProPass,
    revokeProPass,
    fetchProPasses
  } = useAuth();

  const { logs, prs, skills, getStreak, getSkillsPct, showToast } = useFitness();

  const [showFlexCard, setShowFlexCard] = useState(false);

  // Admin Access Pass Form State
  const [grantEmail, setGrantEmail] = useState("");
  const [grantDuration, setGrantDuration] = useState("1week");
  const [grantNote, setGrantNote] = useState("");
  const [isGranting, setIsGranting] = useState(false);
  const [confirmRevokeId, setConfirmRevokeId] = useState(null);

  // Admin Pass List State
  const [passes, setPasses] = useState([]);
  const [loadingPasses, setLoadingPasses] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadPasses = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingPasses(true);
    try {
      const list = await fetchProPasses();
      setPasses(list);
      setNowMs(Date.now());
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPasses(false);
    }
  }, [isAdmin, fetchProPasses]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    fetchProPasses()
      .then((list) => {
        if (!cancelled) {
          setPasses(list);
          setNowMs(Date.now());
        }
      })
      .catch((e) => console.error(e));
    return () => {
      cancelled = true;
    };
  }, [isAdmin, fetchProPasses]);

  const handleGrant = async (e) => {
    e.preventDefault();
    if (!grantEmail.trim()) {
      showToast("Please enter a valid email address.");
      return;
    }
    setIsGranting(true);
    try {
      await grantProPass(grantEmail, grantDuration, grantNote);
      showToast(`PRO pass granted to ${grantEmail}`);
      setGrantEmail("");
      setGrantNote("");
      await loadPasses();
    } catch (err) {
      showToast(err.message || "Failed to grant pass");
    } finally {
      setIsGranting(false);
    }
  };

  const handleRevokeConfirmed = async (passId, email) => {
    try {
      await revokeProPass(passId);
      showToast(`Access revoked for ${email}`);
      setConfirmRevokeId(null);
      await loadPasses();
    } catch {
      showToast("Failed to revoke pass");
    }
  };

  const streak = getStreak();
  const masteryPct = getSkillsPct();
  const totalMins = logs.reduce((acc, s) => acc + (s.min || 0), 0);
  const hoursTrained = Math.floor(totalMins / 60);
  const minsRemaining = totalMins % 60;

  let totalLevels = 0;
  let conqueredCount = 0;
  SKILLS.forEach((s) => {
    totalLevels += s.lv.length;
    (skills[s.id] || []).forEach((v) => {
      if (v) conqueredCount++;
    });
  });

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Athlete";
  const userInitial = displayName.charAt(0).toUpperCase();
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Recently";

  const formatExpiry = (pass) => {
    if (!pass.active) return { label: "Revoked", color: "var(--mut)", active: false };
    if (!pass.expiresAt) return { label: "Permanent VIP", color: "var(--ok)", active: true };
    const diff = new Date(pass.expiresAt).getTime() - nowMs;
    if (diff <= 0) return { label: "Expired", color: "var(--danger)", active: false };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) {
      return { label: `Active · ${days}d ${hours}h left`, color: "var(--ok)", active: true };
    }
    return { label: `Active · ${hours}h left`, color: "var(--ok)", active: true };
  };

  const tierLabel = isAdmin
    ? "Creator / Admin"
    : proPassInfo?.valid
    ? `PRO Pass (${proPassInfo.durationLabel})`
    : isPro
    ? "PRO Athlete"
    : "Free Athlete";

  return (
    <AuthGate
      title="Athlete Profile"
      subtitle="Sign in to view your training progress, share your flex card, and sync your skills across devices."
      icon="👤"
    >
      <div className="vw active" id="v-profile">
        {/* Profile Header Card */}
        <div
          className="card"
          style={{
            marginBottom: "24px",
            background: "linear-gradient(135deg, rgba(255, 107, 44, 0.08) 0%, var(--p) 100%)",
            borderColor: "var(--ln-strong)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  style={{ width: "68px", height: "68px", borderRadius: "50%", border: "2px solid var(--acc)", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: "68px",
                    height: "68px",
                    borderRadius: "50%",
                    background: "var(--acc)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "26px",
                    fontWeight: 900,
                    color: "#090b0e",
                    fontFamily: "var(--font-display), sans-serif"
                  }}
                >
                  {userInitial}
                </div>
              )}

              <div>
                <h1 style={{ fontSize: "24px", margin: 0, fontWeight: 900 }}>{displayName}</h1>
                <div className="meta-row" style={{ marginTop: "4px" }}>
                  <span style={{ color: isAdmin ? "var(--warn)" : isPro ? "var(--acc)" : "var(--mut)" }}>
                    {tierLabel}
                  </span>
                  <span className="meta-sep">·</span>
                  <span>{user?.email}</span>
                  <span className="meta-sep">·</span>
                  <span>Joined {memberSince}</span>
                </div>

                {proPassInfo?.valid && !proPassInfo.permanent && proPassInfo.expiresAt && (
                  <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--ok)" }}>
                    PRO access active until {new Date(proPassInfo.expiresAt).toLocaleDateString()} (
                    {new Date(proPassInfo.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
                  </p>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn gh sm"
                onClick={() => setShowFlexCard(true)}
              >
                Share Flex Card
              </button>
              {!isPro && !isAdmin && (
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => openProModal("All Calisthenics Mastery Trees")}
                >
                  Upgrade to PRO
                </button>
              )}
              <button type="button" className="btn gh sm" onClick={() => logout()}>
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Training Progress & Performance Dashboard */}
        <div className="sect" style={{ marginTop: "8px" }}>
          <h2>Training Progress & Biomechanics</h2>
          <span className="mut">Synced to your account</span>
        </div>

        <div className="grid g4" style={{ marginBottom: "24px" }}>
          <div className="stat">
            <b style={{ color: "var(--acc)" }}>{streak}</b>
            <span>Daily streak</span>
          </div>

          <div className="stat">
            <b>{logs.length}</b>
            <span>Workouts completed</span>
          </div>

          <div className="stat">
            <b style={{ color: "#60a5fa" }}>
              {hoursTrained > 0 ? `${hoursTrained}h ${minsRemaining}m` : `${minsRemaining}m`}
            </b>
            <span>Total mat time</span>
          </div>

          <div className="stat">
            <b style={{ color: "var(--ok)" }}>{masteryPct}%</b>
            <span>Overall mastery</span>
          </div>
        </div>

        {/* Calisthenics Mastery Snapshot & PR Highlights */}
        <div className="grid g2" style={{ marginBottom: "28px" }}>
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ margin: 0, fontSize: "17px" }}>Calisthenics Milestones</h3>
              <Link href="/calis" style={{ color: "var(--acc)", fontSize: "12.5px", textDecoration: "none", fontWeight: 700 }}>
                View Trees →
              </Link>
            </div>
            <p className="mut sm" style={{ marginBottom: "12px" }}>
              You have met <b style={{ color: "var(--tx)" }}>{conqueredCount}</b> of <b style={{ color: "var(--tx)" }}>{totalLevels}</b> standards across {SKILLS.length} ladders.
            </p>
            <div className="pb" style={{ height: "7px" }}>
              <i style={{ width: `${masteryPct}%` }}></i>
            </div>
            <div style={{ marginTop: "14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              {SKILLS.slice(0, 4).map((s) => {
                const uL = skills[s.id] || [];
                const dC = uL.filter(Boolean).length;
                return (
                  <div
                    key={s.id}
                    style={{
                      background: "var(--bg)",
                      padding: "10px",
                      borderRadius: "10px",
                      border: "1px solid var(--ln)"
                    }}
                  >
                    <b style={{ fontSize: "13px", display: "block" }}>{s.n.split("→")[0].trim()}</b>
                    <span className="mut mono-num" style={{ fontSize: "11.5px" }}>
                      Lv {dC} / {s.lv.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ margin: 0, fontSize: "17px" }}>Personal Records</h3>
              <Link href="/progress" style={{ color: "var(--acc)", fontSize: "12.5px", textDecoration: "none", fontWeight: 700 }}>
                Log New PR →
              </Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              {TESTS.map((t) => {
                const history = prs[t.id] || [];
                const best = history.length ? Math.max(...history.map((h) => h.v)) : null;
                return (
                  <div
                    key={t.id}
                    style={{
                      padding: "10px 12px",
                      background: "var(--bg)",
                      borderRadius: "10px",
                      border: "1px solid var(--ln)"
                    }}
                  >
                    <span className="mut" style={{ fontSize: "11.5px", display: "block" }}>
                      {t.n}
                    </span>
                    <b className="mono-num" style={{ fontSize: "18px", color: best ? "var(--acc)" : "var(--mut)" }}>
                      {best ? `${best} ${t.u}` : "—"}
                    </b>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Creator Access Pass Manager (Admins/Owners Only) */}
        {isAdmin && (
          <div
            className="card"
            style={{
              marginBottom: "28px",
              borderColor: "rgba(251, 191, 36, 0.4)",
              background: "linear-gradient(135deg, rgba(251, 191, 36, 0.04) 0%, var(--p) 100%)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", color: "var(--warn)" }}>
                  Creator Access Pass Manager
                </h3>
                <p className="mut sm" style={{ marginTop: "4px" }}>
                  Grant time-limited or permanent PRO access to athletes or testers by email.
                </p>
              </div>
              <button
                type="button"
                className="btn gh sm"
                onClick={loadPasses}
                disabled={loadingPasses}
              >
                {loadingPasses ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            <form onSubmit={handleGrant} className="admin-grant-form">
              <input
                type="email"
                className="inp"
                placeholder="athlete@example.com"
                aria-label="Athlete email"
                value={grantEmail}
                onChange={(e) => setGrantEmail(e.target.value)}
                required
              />

              <select
                className="inp"
                aria-label="Pass duration"
                value={grantDuration}
                onChange={(e) => setGrantDuration(e.target.value)}
              >
                <option value="1day">1 Day (24h)</option>
                <option value="1week">1 Week (7d)</option>
                <option value="1month">1 Month (30d)</option>
                <option value="permanent">Permanent VIP</option>
              </select>

              <input
                type="text"
                className="inp"
                placeholder="Note (e.g. Beta tester)"
                aria-label="Note"
                value={grantNote}
                onChange={(e) => setGrantNote(e.target.value)}
              />

              <button type="submit" className="btn sm" disabled={isGranting}>
                {isGranting ? "Granting..." : "Grant Pass"}
              </button>
            </form>

            <div>
              <h4 style={{ fontSize: "14px", margin: "0 0 10px", color: "var(--tx)" }}>
                Active & Past Passes ({passes.length})
              </h4>
              {passes.length === 0 ? (
                <p className="mut sm">No passes granted yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {passes.map((p) => {
                    const status = formatExpiry(p);
                    const isConfirming = confirmRevokeId === p.id;
                    return (
                      <div
                        key={p.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "10px 14px",
                          background: "var(--bg)",
                          border: "1px solid var(--ln)",
                          borderRadius: "10px",
                          flexWrap: "wrap",
                          gap: "10px"
                        }}
                      >
                        <div>
                          <div className="meta-row">
                            <b style={{ fontSize: "13.5px", color: "var(--tx)" }}>{p.email}</b>
                            <span className="meta-sep">·</span>
                            <span>{p.durationLabel || p.duration}</span>
                            <span className="meta-sep">·</span>
                            <span style={{ color: status.color }}>{status.label}</span>
                          </div>
                          <span className="mut" style={{ fontSize: "11.5px", display: "block", marginTop: "2px" }}>
                            Granted {new Date(p.grantedAt).toLocaleDateString()} {p.note ? `· "${p.note}"` : ""}
                          </span>
                        </div>

                        {status.active &&
                          (isConfirming ? (
                            <div style={{ display: "flex", gap: "6px" }}>
                              <button
                                type="button"
                                className="btn sm"
                                style={{ background: "var(--danger)", color: "#090b0e", minHeight: "34px" }}
                                onClick={() => handleRevokeConfirmed(p.id, p.email)}
                              >
                                Confirm Revoke
                              </button>
                              <button
                                type="button"
                                className="btn gh sm"
                                style={{ minHeight: "34px" }}
                                onClick={() => setConfirmRevokeId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn gh sm"
                              style={{ color: "var(--danger)", minHeight: "34px" }}
                              onClick={() => setConfirmRevokeId(p.id)}
                            >
                              Revoke
                            </button>
                          ))}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Training Activity Feed */}
        <div className="sect">
          <h2>Recent Sessions</h2>
          <span className="mut">Latest completed workouts</span>
        </div>

        <div className="card" style={{ padding: "16px" }}>
          {logs.length === 0 ? (
            <p className="mut sm" style={{ textAlign: "center", margin: "18px 0" }}>
              No workouts logged yet. Start a routine in Programs or Calisthenics.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {logs.slice(0, 5).map((s, i) => {
                const catInfo = CATS[s.cat] || { n: s.cat, c: "#ff6b2c" };
                return (
                  <div
                    key={s.id || i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      background: "var(--bg)",
                      border: "1px solid var(--ln)",
                      borderRadius: "10px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <b style={{ fontSize: "14px", display: "block" }}>{s.n}</b>
                      <span className="mut mono-num" style={{ fontSize: "12px" }}>
                        {s.d}
                      </span>
                    </div>
                    <div className="meta-row">
                      <span style={{ color: catInfo.c }}>{catInfo.n}</span>
                      <span className="meta-sep">·</span>
                      <b className="mono-num" style={{ color: "var(--tx)" }}>
                        {s.min}m
                      </b>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Shareable Flex Card Modal */}
        <FlexCardModal
          isOpen={showFlexCard}
          onClose={() => setShowFlexCard(false)}
          data={{
            title: "Overall Athlete Progress",
            streak,
            mins: totalMins,
            xp: logs.reduce((acc, s) => acc + (s.xp || 50), 0) || 120,
            masteryPct,
            athleteName: displayName
          }}
        />
      </div>
    </AuthGate>
  );
}
