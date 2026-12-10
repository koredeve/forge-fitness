"use client";
import React, { useState, useEffect } from "react";
import { TESTS, CATS } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";

export default function Progress() {
  const { logs, prs, addLog, deleteLog, addPR, getStreak, clearAllLogs } = useFitness();
  const { user, openAuthModal } = useAuth();

  const [sessName, setSessName] = useState("");
  const [sessCat, setSessCat] = useState("calis");
  const [sessMin, setSessMin] = useState(30);
  const [confirmReset, setConfirmReset] = useState(false);

  const [activePRTest, setActivePRTest] = useState(null);
  const [prScoreInput, setPrScoreInput] = useState("");

  useEffect(() => {
    if (!activePRTest) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActivePRTest(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePRTest]);

  const streak = getStreak();
  const totalMins = logs.reduce((a, s) => a + (s.min || 0), 0);
  const avgMins = logs.length ? Math.round(totalMins / logs.length) : 0;

  // Last 7 days chart
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });

  const dayMins = days.map((d) => {
    const dateStr = d.toISOString().slice(0, 10);
    return logs.filter((s) => s.d === dateStr).reduce((a, s) => a + (s.min || 0), 0);
  });

  const maxMin = Math.max(30, ...dayMins);

  const handleAddSess = (e) => {
    e.preventDefault();
    addLog({
      d: new Date().toISOString().slice(0, 10),
      n: sessName.trim() || "Training Session",
      cat: sessCat,
      min: Math.max(1, parseInt(sessMin, 10) || 1)
    });
    setSessName("");
  };

  const handleSavePR = (e) => {
    e.preventDefault();
    if (!activePRTest) return;
    const val = parseInt(prScoreInput, 10);
    if (!val || val <= 0) return;
    addPR(activePRTest.id, val);
    setActivePRTest(null);
    setPrScoreInput("");
  };

  return (
    <div className="vw active" id="v-progress">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h1 className="pg">Progress</h1>
          <p className="sub">
            Numbers that keep you honest. {user ? "Synced live with your cloud account." : "Saved locally on this device — sign in anytime to sync across devices."}
          </p>
        </div>

        {!user && (
          <button
            type="button"
            className="btn gh sm"
            onClick={() => openAuthModal("Sign in to sync your workout logs and PR benchmarks across devices.", "login")}
          >
            Sign In to Sync
          </button>
        )}
      </div>

      <div className="stats" style={{ marginTop: 0 }}>
        <div className="stat">
          <b style={{ color: "var(--acc)" }}>{streak}</b>
          <span>Day streak</span>
        </div>
        <div className="stat">
          <b>{logs.length}</b>
          <span>Sessions</span>
        </div>
        <div className="stat">
          <b>{totalMins}</b>
          <span>Total minutes</span>
        </div>
        <div className="stat">
          <b>{avgMins}</b>
          <span>Avg / session</span>
        </div>
      </div>

      <div className="sect">
        <h2>Last 7 Days</h2>
        <span className="mut">Minutes trained</span>
      </div>

      <div className="card">
        <div className="bars">
          {dayMins.map((m, i) => (
            <div key={i}>
              <span className="bw">{m || ""}</span>
              <div
                className={`bar ${m ? "hot" : ""}`}
                style={{ height: `${Math.max(4, (m / maxMin) * 90)}px` }}
              ></div>
              <span className="bw">{days[i].toLocaleDateString(undefined, { weekday: "short" })}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sect">
        <h2>Personal Records</h2>
        <span className="mut">Benchmark max tests — retest monthly</span>
      </div>

      <div className="grid g2">
        {TESTS.map((t) => {
          const history = prs[t.id] || [];
          const best = history.length ? Math.max(...history.map((x) => x.v)) : 0;
          const last = history[history.length - 1];

          return (
            <div key={t.id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <b style={{ fontSize: "15.5px" }}>{t.n}</b>
                <button
                  type="button"
                  className="btn gh sm"
                  onClick={() => {
                    setActivePRTest(t);
                    setPrScoreInput("");
                  }}
                >
                  + Log Test
                </button>
              </div>

              <div style={{ display: "flex", gap: "24px", marginTop: "10px" }}>
                <div>
                  <b className="mono-num" style={{ fontSize: "24px", color: "var(--acc)" }}>
                    {best || "—"}
                  </b>
                  <span className="mut" style={{ display: "block", fontSize: "11px", marginTop: "2px" }}>
                    BEST ({t.u})
                  </span>
                </div>
                <div>
                  <b className="mono-num" style={{ fontSize: "24px" }}>
                    {last ? last.v : "—"}
                  </b>
                  <span className="mut" style={{ display: "block", fontSize: "11px", marginTop: "2px" }}>
                    LAST {last ? `· ${last.d}` : ""}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="sect">
        <h2>Log a Session Manually</h2>
      </div>

      <div className="card">
        <form onSubmit={handleAddSess} className="fr">
          <label className="f">
            Workout name
            <input
              placeholder="e.g. Push Power"
              value={sessName}
              onChange={(e) => setSessName(e.target.value)}
            />
          </label>
          <label className="f">
            Discipline
            <select value={sessCat} onChange={(e) => setSessCat(e.target.value)}>
              {Object.entries(CATS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.n}
                </option>
              ))}
            </select>
          </label>
          <label className="f" style={{ maxWidth: "120px" }}>
            Minutes
            <input
              type="number"
              min={1}
              max={300}
              value={sessMin}
              onChange={(e) => setSessMin(e.target.value)}
            />
          </label>
          <button type="submit" className="btn">
            + Add Session
          </button>
        </form>

        <div
          style={{
            marginTop: "18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px"
          }}
        >
          <span className="mut sm" style={{ fontWeight: 600 }}>
            Recent Logged Sessions
          </span>

          {logs.length > 0 && !confirmReset && (
            <button
              type="button"
              className="mut sm"
              style={{ fontSize: "12px", color: "var(--danger)", fontWeight: 600 }}
              onClick={() => setConfirmReset(true)}
            >
              Reset History
            </button>
          )}

          {confirmReset && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="mut sm" style={{ fontSize: "12px" }}>
                Clear all logs?
              </span>
              <button
                type="button"
                className="btn sm"
                style={{ background: "var(--danger)", color: "#090b0e", minHeight: "32px" }}
                onClick={() => {
                  clearAllLogs();
                  setConfirmReset(false);
                }}
              >
                Yes, Clear
              </button>
              <button
                type="button"
                className="btn gh sm"
                style={{ minHeight: "32px" }}
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: "10px" }}>
          {logs.length > 0 ? (
            logs.slice(0, 12).map((s, i) => (
              <div key={s.id || i} className="si">
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: CATS[s.cat]?.c || "var(--acc)" }}>
                    {CATS[s.cat]?.n || s.cat}
                  </span>
                  <b>{s.n}</b>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span className="mut sm mono-num">
                    {s.d} · {s.min} min
                  </span>
                  <button
                    type="button"
                    className="mut"
                    aria-label={`Remove session ${s.n}`}
                    onClick={() => deleteLog(i)}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          ) : (
            <span className="mut sm">No sessions yet — complete a guided workout or log one above.</span>
          )}
        </div>
      </div>

      {/* PR Test Log Modal */}
      {activePRTest && (
        <div
          className="ov show"
          role="dialog"
          aria-modal="true"
          aria-label={`Log ${activePRTest.n}`}
          onClick={(e) => e.target === e.currentTarget && setActivePRTest(null)}
        >
          <div className="sheet" style={{ maxWidth: "420px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span className="cali-acc">MAX BENCHMARK TEST</span>
                <h3 style={{ marginTop: "4px" }}>Log {activePRTest.n}</h3>
              </div>
              <button type="button" className="xbtn" onClick={() => setActivePRTest(null)} aria-label="Close">
                ✕
              </button>
            </div>
            <p className="mut sm" style={{ marginBottom: "16px" }}>
              Record your current strict maximum ({activePRTest.u}).
            </p>

            <form onSubmit={handleSavePR}>
              <label htmlFor="pr-score-input" className="mut sm" style={{ display: "block", marginBottom: "6px" }}>
                Score ({activePRTest.u})
              </label>
              <input
                id="pr-score-input"
                type="number"
                autoFocus
                required
                min="1"
                placeholder="e.g. 15"
                value={prScoreInput}
                onChange={(e) => setPrScoreInput(e.target.value)}
                className="inp mono-num"
                style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px" }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <button type="button" className="btn gh" onClick={() => setActivePRTest(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn">
                  Save PR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
