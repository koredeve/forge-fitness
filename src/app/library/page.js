"use client";
import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EXDB, CATS } from "@/data/db";
import { filterExercises } from "@/lib/fitnessLogic";
import ExerciseModal from "@/components/ExerciseModal";

function LibraryContent() {
  const searchParams = useSearchParams();
  const rawParamCat = searchParams.get("cat") || "all";
  const validParamCat = rawParamCat === "all" || CATS[rawParamCat] ? rawParamCat : "all";

  const [prevParamCat, setPrevParamCat] = useState(validParamCat);
  const [selectedCat, setSelectedCat] = useState(validParamCat);
  const [query, setQuery] = useState("");
  const [selectedEx, setSelectedEx] = useState(null);

  if (validParamCat !== prevParamCat) {
    setPrevParamCat(validParamCat);
    setSelectedCat(validParamCat);
  }

  const filtered = filterExercises(EXDB, selectedCat, query);

  return (
    <div className="vw active" id="v-library">
      <h1 className="pg">Movement Library</h1>
      <p className="sub">
        Form is non-negotiable. Search all {EXDB.length} movements by name, muscle group, or equipment to inspect slow-motion demos, muscle activation, and cues.
      </p>

      <div className="filters">
        <button
          type="button"
          className={`fbtn ${selectedCat === "all" ? "on" : ""}`}
          onClick={() => setSelectedCat("all")}
        >
          All ({EXDB.length})
        </button>
        {Object.entries(CATS).map(([k, v]) => (
          <button
            type="button"
            key={k}
            className={`fbtn ${selectedCat === k ? "on" : ""}`}
            onClick={() => setSelectedCat(k)}
          >
            {v.n}
          </button>
        ))}
        <input
          id="q"
          type="search"
          aria-label="Search exercises by name, muscle, or equipment"
          placeholder="Search exercises, muscles, equipment..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "36px 20px" }}>
          <b style={{ fontSize: "17px", display: "block" }}>No movements match &ldquo;{query}&rdquo;</b>
          <p className="mut sm" style={{ marginTop: "6px", marginBottom: "16px" }}>
            Try searching for a muscle group like hamstrings, lats, core, or clear your filters.
          </p>
          <button
            type="button"
            className="btn gh sm"
            onClick={() => {
              setSelectedCat("all");
              setQuery("");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid g3">
          {filtered.map((e) => (
            <button
              type="button"
              key={e.id}
              className="card cl"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "12px",
                textAlign: "left"
              }}
              onClick={() => setSelectedEx(e)}
            >
              <div>
                <div className="meta-row" style={{ marginBottom: "8px" }}>
                  <span style={{ color: CATS[e.cat]?.c }}>{CATS[e.cat]?.n}</span>
                  <span className="meta-sep">·</span>
                  <span className={`lv${e.lv}`}>Level {e.lv}</span>
                  {e.eq && (
                    <>
                      <span className="meta-sep">·</span>
                      <span>{e.eq}</span>
                    </>
                  )}
                </div>

                <b style={{ display: "block", fontSize: "17px", color: "var(--tx)", lineHeight: 1.3 }}>
                  {e.n}
                </b>
                <p className="mut sm" style={{ marginTop: "5px", lineHeight: 1.45 }}>
                  {e.ms}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "10px",
                  borderTop: "1px solid rgba(34, 43, 54, 0.7)",
                  width: "100%"
                }}
              >
                <span className="mut" style={{ fontSize: "12px" }}>
                  {e.cu?.length || 0} form cues
                </span>
                <span style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--acc)" }}>
                  Inspect Form →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <ExerciseModal
        exercise={selectedEx}
        onClose={() => setSelectedEx(null)}
        onSelectExercise={(ex) => setSelectedEx(ex)}
      />
    </div>
  );
}

export default function Library() {
  return (
    <Suspense fallback={<div className="mut sm" style={{ padding: "40px", textAlign: "center" }}>Loading movement library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
