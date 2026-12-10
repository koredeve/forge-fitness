"use client";
import React, { useState, useRef, useEffect } from "react";
import { useFitness } from "@/context/FitnessContext";
import { EXDB, SKILLS } from "@/data/db";
import { parseRichInline } from "@/lib/fitnessLogic";
import { haptics } from "@/lib/haptics";

const DOMAIN_KNOWLEDGE = {
  skills: {
    pullup: `**Strict Pull-Up Mastery Roadmap:**
• **Level 1–3 (Foundation):** Dead Hang (30–45s) → Active Scapular Pulls (3×8, straight arms) → 5-Second Negative Pull-Ups.
• **Level 4–5 (First Strict Rep):** Light Band-Assisted Pull-Ups → First Dead-Hang Strict Pull-Up (no kip, drive elbows toward hips).
• **Level 6–8 (Advanced & Weighted):** 8 Clean Dead-Hang Reps → Chest-to-Bar Pull-Ups → Weighted Pull-Ups (+10kg to +20kg).
*Plateau Buster:* Use **Grease the Groove (GTG)** — perform 50% of your max pull-ups 4–6 times spaced through the day.`,

    dip: `**Dip & Upper-Body Pressing Roadmap:**
• **Foundation:** Bench Dips (3×12) → Assisted Bar Dips → 5-Second Negative Dips.
• **Strict Bar Work:** First Strict Parallel Bar Dip (chest angled 15° forward, elbows ~90°) → 8 Strict Full-Range Dips.
• **Elite & Ring Progression:** Straight-Bar Dips → Gymnastic Ring Dips (turn rings out at top) → Weighted Dips (+15kg).
*Joint Safety Cue:* Keep lats engaged and shoulders depressed away from your ears at the bottom.`,

    muscleup: `**Strict Bar Muscle-Up Blueprint:**
1. **Prerequisite Check:** Build **10+ strict pull-ups** and **12+ parallel bar dips** before drilling the turnover.
2. **Pulling Trajectory:** Pull in a slight 'C' arc around the bar toward your lower sternum, not straight vertically.
3. **The Turnover:** At peak pull height, aggressively rotate your wrists over the bar while leaning your chest forward.
4. **The Lockout:** Press smoothly out of the straight-bar dip to full extension.
*Top Drill:* Jumping transitions on a low bar and explosive chest-to-bar pulls.`,

    handstand: `**Freestanding Handstand Biomechanics:**
1. **Spider-Fingers:** Spread fingers wide and press fingertips into the floor to catch over-balance; press palm heel for under-balance.
2. **Elevated Scapulae:** Push tall through the floor so shoulders hug your ears.
3. **Hollow Alignment:** Squeeze glutes, lock knees, and tuck ribs in to avoid a banana back.
4. **Progression:** Wall Walks → Chest-to-Wall Hold (45s) → Wall Toe Taps → Freestanding Kick-Ups.`,

    planche: `**Planche Biomechanics:**
1. **Scapular Protraction & Depression:** Push the floor away and dome your upper back while keeping shoulders down.
2. **Forward Lean:** Shift your center of mass ahead of your wrists so shoulders stack over the balance point.
3. **Tendon Timeline:** Condition wrists and straight-arm biceps tendons conservatively — connective tissue adapts slower than muscle.
4. **Ladder:** Frog Stand (30s) → Tuck Planche (15s) → Advanced Tuck (12s) → Straddle → Full Planche.`,

    frontlever: `**Front Lever Biomechanics:**
1. **Lat Pulldown Torque:** Drive the bar downward toward your hips with locked straight arms.
2. **Active Depression:** Pull shoulder blades down and slightly back while bracing your ribcage.
3. **Posterior Pelvic Tilt:** Squeeze glutes hard so hips stay level with shoulders.
4. **Ladder:** Tuck FL (20s) → Advanced Tuck (15s) → Single-Leg (10s/side) → Straddle → Full Front Lever.`,

    pistol: `**Pistol Squat Mastery:**
1. **Ankle Mobility:** If your heel lifts, elevate it on a small wedge/book while building ankle dorsiflexion.
2. **Counterbalance:** Reach both arms forward to keep your center of gravity over mid-foot.
3. **Ladder:** Deep Squats (25 reps) → Bulgarian Split Squats (3×10) → Box Pistols → Full Floor Pistol Squat.`,

    nordic: `**Nordic Hamstring Curl Protocol:**
1. **Knee & Hamstring Resilience:** Eccentric knee-flexion overload is one of the strongest hamstring builders available.
2. **Hips Locked Straight:** Squeeze glutes the entire descent — avoid hinging at the hips.
3. **5-Second Rule:** Lower slowly for 5 seconds, catch softly with hands, and push lightly back up.`,

    lsit: `**L-Sit & V-Sit Core Compression:**
1. **Scapular Depression:** Push down hard through hands or parallettes so your torso lifts high.
2. **Quad Lock:** Contract quads tightly to keep knees 100% straight.
3. **Ladder:** Foot-Supported (30s) → Tuck L-Sit (20s) → One-Leg Extended (15s/side) → Full L-Sit (15–30s) → V-Sit.`
  },

  injuries: {
    wrist: `**Wrist Pain in Handstands & Push-Ups:**
• **Immediate Fix:** Switch to **parallettes or push-up handles** so wrists stay neutral instead of 90° extended.
• **Load Distribution:** Spread fingers wide and press into fingertips rather than dumping weight onto the heel of the palm.
• **Pre-Session Prep:** 30s wrist rocks (extension & flexion) plus 15 gentle finger pulses before every floor session.`,

    elbow: `**Elbow Tendon Ache (Golfer's / Tennis Elbow):**
• **Inner Elbow (Medial):** Often triggered by heavy straight-bar chin-up volume. Use **gymnastic rings** or neutral grip to reduce torque.
• **Outer Elbow (Lateral):** Common with sudden straight-arm planche volume. Add light eccentric wrist extensions (3×15).
• **Golden Rule:** Cut aggravating volume by 50% for 10 days early rather than training through sharp pain.`,

    shoulder: `**Shoulder Pinch on Dips or Pull-Ups:**
• **On Dips:** Stop at 90° elbow bend, keep elbows tracked at ~45°, and maintain a slight forward torso lean.
• **On Pull-Ups:** Avoid collapsing into a passive shrug at the bottom — stay in an active scapular hang.
• **Prehab:** 20 stick/band shoulder dislocates + 15 band pull-aparts before upper sessions.`,

    back: `**Lower Back Tightness on Core Work:**
• **Hollow Body / Leg Raises:** Arching means your hip flexors have taken over from your deep core.
• **Correction:** Bend knees or regress to tuck holds until your lower back stays pressed firmly into the floor.`
  },

  nutrition: {
    protein: `**Athlete Protein Formula:**
• Target **1.6–2.2 g per kg of bodyweight** daily (for a 75kg athlete, that's 120–165g protein).
• Split across 3–4 meals (30–45g each) for steady recovery.
• Check the **Fuel** tab to calculate your exact personal calorie, macro, and hydration targets.`,

    relativeStrength: `**Relative Strength & Body Composition:**
• In calisthenics, **your body is the resistance**. Staying lean improves strength-to-weight ratio on every static and explosive skill.
• For recomposition, eat at maintenance with high protein; for a cut, use a modest **−300 to −400 kcal deficit** so strength stays high.`,

    hydration: `**Hydration & Tendon Performance:**
• Target **35 ml per kg bodyweight** daily plus 400–500 ml for sweaty sessions.
• Even mild dehydration noticeably reduces grip endurance and handstand focus.`,

    prepost: `**Pre- & Post-Training Fueling:**
• **60–90 Min Before:** Easy-to-digest carbs (oats + banana or rice + honey) and water.
• **Within 2 Hours After:** 35–45g lean protein + complex carbs (rice, potatoes, fruit) to refill glycogen and repair muscle.`
  },

  programming: {
    rest: `**Optimal Rest Intervals by Goal:**
• **High-Skill / Max Strength (Muscle-Up, Planche, HSPU):** Rest **2.5–3.5 minutes** for full nervous-system recovery.
• **Hypertrophy & Volume (Push-Ups, Dips, Pull-Ups, Squats):** Rest **60–90 seconds**.
• **Core Isometrics (Plank, Hollow Body, L-Sit):** Rest **30–45 seconds**.
• **HIIT / Conditioning:** Rest **15–30 seconds**.`,

    split: `**Recommended Weekly Splits:**
• **3 Days / Week:** Full Body (Mon / Wed / Fri) — ideal for beginners and busy schedules.
• **4 Days / Week:** Upper / Lower split — great for hypertrophy plus skill practice.
• **5–6 Days / Week:** Push / Pull / Legs with a dedicated mobility & skill day.
*Tip:* Explore **Foundation 30**, **Strength Builder**, and **Hybrid Athlete** on the **Programs** page.`,

    overload: `**Progressive Overload Without Heavy Weights:**
1. **Change Leverage:** Tuck → Advanced Tuck → Straddle → Full body.
2. **Slow Tempo:** 3–4 second negatives dramatically increase mechanical tension.
3. **Elevate Feet:** Shift more bodyweight onto shoulders, upper chest, or upper back.
4. **Pause Reps:** Add a strict 1–2 second dead-stop at the hardest point of each rep.`
  }
};

function FormattedMessage({ text }) {
  const lines = text.split("\n");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      {lines.map((line, i) => {
        const tokens = parseRichInline(line);
        return (
          <div key={i}>
            {tokens.map((tok, j) => {
              if (tok.type === "bold") return <strong key={j} style={{ color: "var(--tx)", fontWeight: 700 }}>{tok.value}</strong>;
              if (tok.type === "italic") return <em key={j} style={{ color: "var(--acc2)", fontStyle: "italic" }}>{tok.value}</em>;
              return <React.Fragment key={j}>{tok.value}</React.Fragment>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export default function CoachAssistant() {
  const { activeSession } = useFitness();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "coach",
      text: `Welcome. I'm **Coach FORGE** — ask me about any of the **${EXDB.length} exercises**, **${SKILLS.length} skill trees**, joint prehab, nutrition targets, or training splits.`
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const latestMsgRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      latestMsgRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [messages, isOpen]);

  // Hide floating assistant while guided WorkoutPlayer is running
  if (activeSession) return null;

  const quickChips = [
    { label: "First Muscle-Up", query: "How do I unlock my first strict muscle-up?" },
    { label: "Planche Cues", query: "How to progress to a full planche?" },
    { label: "Front Lever", query: "What are the key cues for front lever?" },
    { label: "Wrist Pain Fix", query: "How do I stop wrist pain in handstands and pushups?" },
    { label: "Elbow Tendon Pain", query: "How do I fix elbow pain from pullups and dips?" },
    { label: "Protein & Fuel", query: "How much protein should I eat for calisthenics?" },
    { label: "Rest Periods", query: "What are optimal rest intervals?" },
    { label: "20-Min Routine", query: "Give me a quick 20 minute calisthenics workout" }
  ];

  const generateCoachResponse = (userQuery) => {
    const q = userQuery.toLowerCase().trim();

    if (q.includes("muscle up") || q.includes("muscle-up") || q.includes("muscleup") || q.includes("bar mu")) {
      return DOMAIN_KNOWLEDGE.skills.muscleup;
    }
    if (q.includes("planche") || q.includes("frog stand")) return DOMAIN_KNOWLEDGE.skills.planche;
    if (q.includes("front lever") || q.includes("frontlever") || q.includes("flev")) return DOMAIN_KNOWLEDGE.skills.frontlever;
    if (q.includes("handstand") || q.includes("hstand") || q.includes("hand stand") || q.includes("hspu")) return DOMAIN_KNOWLEDGE.skills.handstand;
    if (q.includes("pullup") || q.includes("pull up") || q.includes("pull-up") || q.includes("chinup") || q.includes("chin up")) return DOMAIN_KNOWLEDGE.skills.pullup;
    if (q.includes("dip") || q.includes("dips") || q.includes("ring dip")) return DOMAIN_KNOWLEDGE.skills.dip;
    if (q.includes("pistol") || q.includes("single leg squat")) return DOMAIN_KNOWLEDGE.skills.pistol;
    if (q.includes("nordic") || q.includes("hamstring curl")) return DOMAIN_KNOWLEDGE.skills.nordic;
    if (q.includes("l-sit") || q.includes("lsit") || q.includes("l sit") || q.includes("v-sit") || q.includes("vsit")) return DOMAIN_KNOWLEDGE.skills.lsit;

    if (q.includes("wrist") || q.includes("carpal")) return DOMAIN_KNOWLEDGE.injuries.wrist;
    if (q.includes("elbow") || q.includes("golfer") || q.includes("tennis elbow") || q.includes("tendon")) return DOMAIN_KNOWLEDGE.injuries.elbow;
    if (q.includes("shoulder") || q.includes("rotator") || q.includes("impingement")) return DOMAIN_KNOWLEDGE.injuries.shoulder;
    if (q.includes("back pain") || q.includes("lower back") || q.includes("spine")) return DOMAIN_KNOWLEDGE.injuries.back;

    if (q.includes("protein") || q.includes("shake") || q.includes("chicken")) return DOMAIN_KNOWLEDGE.nutrition.protein;
    if (q.includes("fat") || q.includes("weight loss") || q.includes("cut") || q.includes("bulk") || q.includes("lean")) return DOMAIN_KNOWLEDGE.nutrition.relativeStrength;
    if (q.includes("water") || q.includes("hydration") || q.includes("drink")) return DOMAIN_KNOWLEDGE.nutrition.hydration;
    if (q.includes("food") || q.includes("eat") || q.includes("diet") || q.includes("meal")) return DOMAIN_KNOWLEDGE.nutrition.prepost;

    if (q.includes("rest") || q.includes("interval") || q.includes("break")) return DOMAIN_KNOWLEDGE.programming.rest;
    if (q.includes("split") || q.includes("program") || q.includes("how many days")) return DOMAIN_KNOWLEDGE.programming.split;
    if (q.includes("overload") || q.includes("harder") || q.includes("plateau")) return DOMAIN_KNOWLEDGE.programming.overload;
    if (q.includes("20") || q.includes("quick workout") || q.includes("fast routine") || q.includes("short workout")) {
      return `**20-Minute Full-Body Calisthenics Session:**
1. **Push-Ups:** 4 sets × 12–15 reps (60s rest)
2. **Australian Rows:** 4 sets × 10–12 reps (60s rest)
3. **Bulgarian Split Squats:** 3 sets × 10 / side (45s rest)
4. **Hollow Body Hold:** 3 sets × 30s (30s rest)
*Tip:* Build and launch this exact split inside **Programs → Build Custom Routine**.`;
    }

    const matchedEx = EXDB.find(
      (e) => q.includes(e.n.toLowerCase()) || q.includes(e.id) || e.ms.toLowerCase().includes(q)
    );

    if (matchedEx) {
      return `**Exercise Breakdown: ${matchedEx.n}**
• **Target Muscles:** ${matchedEx.ms}
• **Equipment:** ${matchedEx.eq}
• **Key Cues:** ${matchedEx.cu.join(" · ")}
• **Avoid:** ${matchedEx.bd.join(" · ")}
• **Easier / Harder:** ${matchedEx.reg} → ${matchedEx.prog}
*Open the **Library** tab to watch the slow-motion breakdown of ${matchedEx.n}.*`;
    }

    return `**Core Calisthenics Principles:**
1. **Form Over Ego:** Full lockouts and strict 3-second negatives build far more strength than rushed half-reps.
2. **Respect Tendon Timelines:** Straight-arm skills (Planche, Front Lever) load connective tissue heavily — increase volume slowly.
3. **Consistency Wins:** Three to four focused 30-minute sessions weekly outperform occasional marathon workouts.
*Try asking about Muscle-Ups, Planche, Handstands, Wrist Pain, Rest Intervals, or Protein Targets.*`;
  };

  const handleSend = (textToSend = null) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    haptics.light();
    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const response = generateCoachResponse(query);
      setMessages((prev) => [...prev, { sender: "coach", text: response }]);
      setIsTyping(false);
      haptics.medium();
    }, 280);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="coach-fab-wrap">
        <button
          type="button"
          className="coach-fab-btn"
          onClick={() => {
            haptics.light();
            setIsOpen(!isOpen);
          }}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close Coach FORGE assistant" : "Open Coach FORGE assistant"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {isOpen ? (
              <path d="M18 6 6 18M6 6l12 12" />
            ) : (
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            )}
          </svg>
          <span className="coach-fab-label">{isOpen ? "Close Coach" : "Ask Coach"}</span>
        </button>
      </div>

      {/* Floating Coach Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Coach FORGE Q&A"
          className="coach-panel"
        >
          {/* Header */}
          <div
            style={{
              padding: "12px 16px",
              background: "var(--p2)",
              borderBottom: "1px solid var(--ln)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexShrink: 0
            }}
          >
            <div>
              <b style={{ fontSize: "14.5px", display: "block", lineHeight: 1.2 }}>Coach FORGE</b>
              <span className="mut" style={{ fontSize: "11.5px" }}>
                Biomechanics, prehab & programming guide
              </span>
            </div>

            <button
              type="button"
              className="xbtn"
              onClick={() => setIsOpen(false)}
              aria-label="Close Coach FORGE"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              padding: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "10px"
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                ref={idx === messages.length - 1 ? latestMsgRef : null}
                style={{
                  alignSelf: m.sender === "user" ? "flex-end" : "flex-start",
                  maxWidth: "90%",
                  background: m.sender === "user" ? "var(--acc)" : "var(--p2)",
                  color: m.sender === "user" ? "#090b0e" : "var(--tx)",
                  padding: "10px 13px",
                  borderRadius: m.sender === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                  fontSize: "13px",
                  lineHeight: 1.5,
                  fontWeight: m.sender === "user" ? 600 : 400,
                  border: m.sender === "user" ? "none" : "1px solid var(--ln)"
                }}
              >
                {m.sender === "user" ? m.text : <FormattedMessage text={m.text} />}
              </div>
            ))}

            {isTyping && (
              <div
                style={{
                  alignSelf: "flex-start",
                  background: "var(--p2)",
                  padding: "8px 12px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "var(--mut)"
                }}
              >
                Thinking...
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div
            style={{
              padding: "8px 12px",
              background: "var(--bg)",
              borderTop: "1px solid var(--ln)",
              overflowX: "auto",
              display: "flex",
              gap: "6px"
            }}
          >
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                className="chip"
                style={{
                  fontSize: "11.5px",
                  padding: "6px 10px",
                  color: "var(--tx)",
                  background: "var(--p2)"
                }}
                onClick={() => handleSend(chip.query)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            style={{
              padding: "10px 12px",
              borderTop: "1px solid var(--ln)",
              display: "flex",
              gap: "8px",
              background: "var(--p2)"
            }}
          >
            <input
              type="text"
              className="inp"
              placeholder="Ask about form, pain, splits, fuel..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask Coach FORGE a question"
              style={{ flex: 1, minHeight: "40px", padding: "8px 12px", fontSize: "13px" }}
            />
            <button type="submit" className="btn sm" style={{ minHeight: "40px", padding: "0 14px" }}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
