"use client";
import React, { useState } from "react";
import Link from "next/link";
import { CATS, WORKOUTS, SKILLS, EXDB, PROGRAMS } from "@/data/db";
import { useFitness } from "@/context/FitnessContext";
import { useAuth } from "@/context/AuthContext";
import WorkoutModal from "@/components/WorkoutModal";

const CATEGORY_IMAGES = {
  calis: "/illustrations/muscleup.jpg",
  weights: "/banners/weights.jpg",
  hiit: "/banners/strength.jpg",
  cardio: "/banners/foundation.jpg",
  core: "/illustrations/lsit.jpg",
  mobility: "/illustrations/hstand.jpg"
};

const FAQS = [
  {
    q: "What makes FORGE HIM calisthenics-first?",
    a: "Unlike traditional gym apps centered around machines, FORGE HIM treats your body as the primary resistance. Every movement progresses along biomechanical leverage mechanics and relative strength ladders."
  },
  {
    q: "Do I need gym equipment to start?",
    a: "Zero equipment is needed for Level 1 fundamentals (push-ups, squats, hollow body holds). To climb the advanced ladders (pull-up, dip, muscle-up), a pull-up bar and dip station or parallettes are all you need."
  },
  {
    q: "How do the Skill Trees work?",
    a: `All ${SKILLS.length} signature calisthenics ladders (such as Full Planche, Bar Muscle-Up, and Front Lever) break down into progressive milestones. Once you hit a level's strict form standard, check it off to raise your Mastery Score.`
  },
  {
    q: "Can I build real muscle and strength with bodyweight alone?",
    a: "Yes. Hypertrophy and strength respond to mechanical tension. By shifting leverage — from regular push-ups to pseudo-planche or handstand push-ups — you create heavy overload without needing racks of plates."
  },
  {
    q: "Is FORGE HIM suitable for beginners?",
    a: "Yes. Foundation 30 and Level 1 skill standards start from the ground up (scapular pulls, dead hangs, incline pushes) with slow-motion form guides designed to condition tendons safely."
  },
  {
    q: "What is included in FORGE PRO?",
    a: `PRO unlocks all ${SKILLS.length} mastery ladders, all ${PROGRAMS.length} multi-week programs, and cloud sync across devices. Every new account can activate a 7-day free trial with no credit card required.`
  }
];

export default function Home() {
  const { logs, getStreak, getSkillsPct } = useFitness();
  const { user, openAuthModal } = useAuth();
  const [previewWorkout, setPreviewWorkout] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const [nowMs] = useState(() => Date.now());
  const streak = getStreak();
  const mastery = getSkillsPct();
  const total = logs.length;
  const wk = logs.filter((s) => nowMs - new Date(s.d).getTime() < 7 * 864e5).length;

  const dateStr = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  const mqText = "PULL-UP · MUSCLE-UP · PLANCHE · FRONT LEVER · HANDSTAND · L-SIT · PISTOL · ".repeat(3);
  const ignitionWorkout = WORKOUTS.find((w) => w.id === "w1");

  const handleStartWorkout = () => {
    if (ignitionWorkout) {
      setPreviewWorkout(ignitionWorkout);
    }
  };

  const toggleFaq = (idx) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="vw active" id="v-home">
      {/* Hero Banner */}
      <section
        style={{
          position: "relative",
          borderRadius: "22px",
          overflow: "hidden",
          border: "1px solid var(--ln)",
          marginBottom: "20px",
          background: "#090b0e",
          minHeight: "340px",
          display: "flex",
          alignItems: "flex-end"
        }}
      >
        <img
          src="/banners/hero.jpg"
          alt="Calisthenics athlete training"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 25%",
            opacity: 0.44,
            filter: "contrast(112%) brightness(88%)",
            display: "block"
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            background: "linear-gradient(180deg, rgba(9, 11, 14, 0.08) 0%, rgba(9, 11, 14, 0.88) 55%, rgba(9, 11, 14, 0.98) 100%)",
            padding: "48px 26px 26px"
          }}
        >
          <div className="kick" style={{ marginBottom: "8px", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            {dateStr} · {user ? user.displayName || user.email?.split("@")[0] : "Calisthenics First"}
          </div>

          <h1 className="pg" style={{ margin: "2px 0 0" }}>
            Forge your
            <br />
            <em>power.</em>
          </h1>

          <p className="sub" style={{ margin: "10px 0 18px", maxWidth: "56ch", color: "rgba(241, 245, 249, 0.82)" }}>
            Bodyweight leverage mastery, progressive skill trees, slow-motion form breakdowns, and guided relative-strength routines.
          </p>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" className="btn" onClick={handleStartWorkout}>
              ▶ Start: Full Body Ignition
            </button>
            <Link href="/calis" className="btn gh">
              Explore Skill Trees →
            </Link>
          </div>
        </div>
      </section>

      {/* Account / Trial Banner */}
      {!user ? (
        <div
          className="card"
          style={{
            background: "linear-gradient(135deg, rgba(255, 107, 44, 0.1) 0%, var(--p) 100%)",
            borderColor: "rgba(255, 107, 44, 0.35)",
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "18px"
          }}
        >
          <div>
            <b style={{ color: "var(--tx)", fontSize: "15px", display: "block" }}>
              7-Day Free PRO Pass for New Athletes
            </b>
            <span className="mut sm" style={{ display: "block", marginTop: "2px" }}>
              Unlock all {SKILLS.length} mastery ladders, {EXDB.length} exercise form breakdowns, and cloud sync. No card required.
            </span>
          </div>
          <button
            type="button"
            className="btn sm"
            onClick={() => openAuthModal("Create your free account to claim your 7-day PRO trial pass.", "signup")}
          >
            Claim 7-Day Trial →
          </button>
        </div>
      ) : (
        <div
          className="card"
          style={{
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "18px",
            borderColor: "rgba(52, 211, 153, 0.3)"
          }}
        >
          <div>
            <b style={{ color: "var(--tx)", fontSize: "14.5px", display: "block" }}>
              Welcome back, {user.displayName || user.email?.split("@")[0]}
            </b>
            <span className="mut sm">Progress, skill milestones, and custom routines are synced to your account.</span>
          </div>
          <Link href="/profile" className="btn gh sm">
            View Profile
          </Link>
        </div>
      )}

      {/* Live Stats */}
      <div className="stats" style={{ marginTop: 0 }}>
        <div className="stat">
          <b>{streak}</b>
          <span>Day streak</span>
        </div>
        <div className="stat">
          <b>{wk}</b>
          <span>Sessions / 7d</span>
        </div>
        <div className="stat">
          <b>{total}</b>
          <span>Total sessions</span>
        </div>
        <div className="stat">
          <b>{mastery}%</b>
          <span>Skill mastery</span>
        </div>
      </div>

      <div className="mq" aria-hidden="true">
        <div>{mqText}</div>
      </div>

      <div className="sect">
        <h2>Train Your Way</h2>
        <span className="mut">Calisthenics leads the pack</span>
      </div>

      {/* Discipline Grid */}
      <div className="homecats">
        <Link
          href="/calis"
          className="mtile cl"
          style={{
            background: "linear-gradient(180deg, rgba(58, 28, 10, 0.35) 0%, rgba(14, 17, 22, 0.96) 100%)"
          }}
        >
          <img
            src={CATEGORY_IMAGES.calis}
            alt="Calisthenics"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.38,
              zIndex: 1
            }}
          />
          <div style={{ position: "relative", zIndex: 2 }}>
            <span className="cali-acc" style={{ display: "block", marginBottom: "4px" }}>
              FOCUS DISCIPLINE
            </span>
            <b>Calisthenics</b>
            <small>{SKILLS.length} skill trees · progressions · bodyweight mastery</small>
          </div>
        </Link>

        {[
          ["weights", "Strength"],
          ["hiit", "Conditioning"],
          ["cardio", "Endurance"],
          ["core", "Stability"],
          ["mobility", "Joint Health"]
        ].map(([c, eyebrow]) => (
          <Link
            key={c}
            href={`/library?cat=${c}`}
            className="mtile cl"
            style={{
              background: "linear-gradient(180deg, rgba(17, 21, 27, 0.28) 0%, rgba(14, 17, 22, 0.96) 100%)"
            }}
          >
            <img
              src={CATEGORY_IMAGES[c]}
              alt={CATS[c]?.n}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.34,
                zIndex: 1
              }}
            />
            <div style={{ position: "relative", zIndex: 2 }}>
              <span
                style={{
                  display: "block",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: CATS[c]?.c,
                  textTransform: "uppercase",
                  marginBottom: "4px"
                }}
              >
                {eyebrow}
              </span>
              <b>{CATS[c]?.n}</b>
              <small>Explore {CATS[c]?.n.toLowerCase()} library & form cues</small>
            </div>
          </Link>
        ))}
      </div>

      {/* How FORGE Works */}
      <div className="sect" style={{ marginTop: "40px" }}>
        <h2>How FORGE HIM Works</h2>
        <span className="mut">Three clear steps</span>
      </div>
      <div className="grid g3">
        <div className="card">
          <span className="mono-num" style={{ fontSize: "12px", fontWeight: 700, color: "var(--acc)", letterSpacing: "0.08em" }}>
            01
          </span>
          <b style={{ display: "block", fontSize: "17px", marginTop: "8px" }}>Pick a Skill or Plan</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Choose any of the {SKILLS.length} calisthenics skill trees or start a structured multi-week program.
          </p>
        </div>

        <div className="card">
          <span className="mono-num" style={{ fontSize: "12px", fontWeight: 700, color: "var(--ok)", letterSpacing: "0.08em" }}>
            02
          </span>
          <b style={{ display: "block", fontSize: "17px", marginTop: "8px" }}>Follow the Guided Player</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Audio chimes, 3-2-1 countdowns, timed isometric holds, and slow-motion form demos keep every set sharp.
          </p>
        </div>

        <div className="card">
          <span className="mono-num" style={{ fontSize: "12px", fontWeight: 700, color: "var(--warn)", letterSpacing: "0.08em" }}>
            03
          </span>
          <b style={{ display: "block", fontSize: "17px", marginTop: "8px" }}>Track Standards & Streaks</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Check off conquered levels, log monthly PR tests, and build unbroken daily training consistency.
          </p>
        </div>
      </div>

      {/* Philosophy */}
      <div className="sect">
        <h2>Why Calisthenics First?</h2>
      </div>
      <div className="grid g3">
        <div className="card">
          <b style={{ fontSize: "16px", color: "var(--tx)" }}>Relative Strength</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Being strong for your bodyweight transfers to every sport. Every kilo earns its place.
          </p>
        </div>
        <div className="card">
          <b style={{ fontSize: "16px", color: "var(--tx)" }}>Zero Excuses</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            A bar and a floor make a complete gym — travel-proof, weatherproof, and membership-optional.
          </p>
        </div>
        <div className="card">
          <b style={{ fontSize: "16px", color: "var(--tx)" }}>Skills, Not Just Sets</b>
          <p className="mut sm" style={{ marginTop: "6px" }}>
            Muscle-ups, handstands, and levers turn training into tangible mastery that keeps motivation high.
          </p>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="sect" style={{ marginTop: "44px" }}>
        <h2>Frequently Asked Questions</h2>
        <span className="mut">Quick answers</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {FAQS.map((faq, i) => {
          const isOpen = openFaq === i;
          return (
            <div
              key={i}
              className="card"
              style={{
                padding: 0,
                borderColor: isOpen ? "rgba(255, 107, 44, 0.55)" : "var(--ln)",
                transition: "border-color 0.18s ease"
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleFaq(i)}
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  padding: "16px 20px",
                  textAlign: "left"
                }}
              >
                <b style={{ fontSize: "15px", color: isOpen ? "var(--acc)" : "var(--tx)" }}>{faq.q}</b>
                <span
                  aria-hidden="true"
                  style={{
                    fontSize: "20px",
                    lineHeight: 1,
                    color: isOpen ? "var(--acc)" : "var(--mut)",
                    transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                    transition: "transform 0.18s ease",
                    flexShrink: 0
                  }}
                >
                  +
                </span>
              </button>
              {isOpen && (
                <p className="mut sm" style={{ padding: "0 20px 18px", lineHeight: 1.65, fontSize: "13.5px" }}>
                  {faq.a}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Routine Detail Modal */}
      <WorkoutModal workout={previewWorkout} onClose={() => setPreviewWorkout(null)} />
    </div>
  );
}
