"use client";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { SKILLS, WORKOUTS } from "@/data/db";
import { computeStreak, computeSkillsMastery } from "@/lib/fitnessLogic";

const USERS_COLLECTION = "him_users";

const FitnessContext = createContext({});

export const useFitness = () => useContext(FitnessContext);

export function FitnessProvider({ children }) {
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [prs, setPrs] = useState({});
  const [skills, setSkills] = useState({});
  const [customRoutines, setCustomRoutines] = useState([]);
  const [sound, setSound] = useState(true);
  const [activeSession, setActiveSession] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  // Refs to avoid stale closure during async saves
  const stateRef = useRef({ logs, prs, skills });
  useEffect(() => {
    stateRef.current = { logs, prs, skills };
  }, [logs, prs, skills]);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3000);
  };

  const playBeep = (freq = 880, dur = 0.25) => {
    if (!sound) return;
    try {
      if (typeof window !== "undefined") {
        window.AC = window.AC || new (window.AudioContext || window.webkitAudioContext)();
        const o = window.AC.createOscillator();
        const g = window.AC.createGain();
        o.frequency.value = freq;
        o.type = "sine";
        g.gain.value = 0.15;
        o.connect(g);
        g.connect(window.AC.destination);
        const t = window.AC.currentTime;
        o.start(t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.stop(t + dur);
      }
    } catch {
      // Audio autoplay restriction suppression
    }
  };

  // 1. Load sound preference
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const localSound = JSON.parse(localStorage.getItem("forge.sound") || "true");
        setSound(localSound);
      } catch {
        // ignore storage access issues
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Load user-scoped or guest local data, plus Firestore sync when signed in
  useEffect(() => {
    const scope = user ? user.uid : "guest";
    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const localLogs = JSON.parse(localStorage.getItem(`forge.log_${scope}`) || "[]");
        const localPrs = JSON.parse(localStorage.getItem(`forge.pr_${scope}`) || "{}");
        const localSkills = JSON.parse(localStorage.getItem(`forge.skills_${scope}`) || "{}");
        const localRoutines = JSON.parse(localStorage.getItem(`forge.custom_routines_${scope}`) || "[]");
        setLogs(Array.isArray(localLogs) ? localLogs : []);
        setPrs(localPrs && typeof localPrs === "object" ? localPrs : {});
        setSkills(localSkills && typeof localSkills === "object" ? localSkills : {});
        setCustomRoutines(Array.isArray(localRoutines) ? localRoutines : []);
      } catch {
        setLogs([]);
        setPrs({});
        setSkills({});
        setCustomRoutines([]);
      }
    });

    if (!user) {
      return () => {
        cancelled = true;
      };
    }

    const uid = user.uid;
    const fetchFirestoreData = async () => {
      try {
        const userRef = doc(db, USERS_COLLECTION, uid);
        const snap = await getDoc(userRef).catch(() => null);

        if (snap && snap.exists()) {
          const data = snap.data();
          const remoteLogs = data.logs || [];
          const remotePrs = data.prs || {};
          const remoteSkills = data.skills || {};
          const remoteRoutines = data.customRoutines || [];

          setLogs(remoteLogs);
          setPrs(remotePrs);
          setSkills(remoteSkills);
          if (remoteRoutines.length > 0) {
            setCustomRoutines(remoteRoutines);
          }

          localStorage.setItem(`forge.log_${uid}`, JSON.stringify(remoteLogs));
          localStorage.setItem(`forge.pr_${uid}`, JSON.stringify(remotePrs));
          localStorage.setItem(`forge.skills_${uid}`, JSON.stringify(remoteSkills));
          if (remoteRoutines.length > 0) {
            localStorage.setItem(`forge.custom_routines_${uid}`, JSON.stringify(remoteRoutines));
          }
        }
      } catch {
        // Fall back gracefully to local storage
      }
    };

    fetchFirestoreData();
  }, [user]);

  // 3. Persist to local storage (always) & Firestore (when signed in)
  const persistData = async (newLogs, newPrs, newSkills) => {
    const scope = user ? user.uid : "guest";
    try {
      localStorage.setItem(`forge.log_${scope}`, JSON.stringify(newLogs));
      localStorage.setItem(`forge.pr_${scope}`, JSON.stringify(newPrs));
      localStorage.setItem(`forge.skills_${scope}`, JSON.stringify(newSkills));

      if (user) {
        const userRef = doc(db, USERS_COLLECTION, user.uid);
        await setDoc(
          userRef,
          {
            logs: newLogs,
            prs: newPrs,
            skills: newSkills,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        ).catch(() => {});
      }
    } catch {
      // Storage fallback
    }
  };

  const clearAllLogs = async () => {
    setLogs([]);
    setPrs({});
    setSkills({});
    const scope = user ? user.uid : "guest";
    try {
      localStorage.removeItem(`forge.log_${scope}`);
      localStorage.removeItem(`forge.pr_${scope}`);
      localStorage.removeItem(`forge.skills_${scope}`);
      if (user) {
        const userRef = doc(db, USERS_COLLECTION, user.uid);
        await setDoc(
          userRef,
          { logs: [], prs: {}, skills: {}, updatedAt: new Date().toISOString() },
          { merge: true }
        ).catch(() => {});
      }
    } catch {
      // ignore
    }
    showToast("Training logs & history reset");
  };

  const addLog = async (entry) => {
    const logItem = {
      id: entry.id || `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      d: entry.d || new Date().toISOString().slice(0, 10),
      n: entry.n || "Training Session",
      cat: entry.cat || "calis",
      min: Math.max(1, Number(entry.min) || 1),
      xp: entry.xp || 75,
      exercises: entry.exercises || [],
      createdAt: new Date().toISOString()
    };

    const updated = [logItem, ...stateRef.current.logs];
    setLogs(updated);
    await persistData(updated, stateRef.current.prs, stateRef.current.skills);
    showToast(user ? "Workout saved & synced to cloud" : "Workout saved locally (sign in to cloud sync)");
  };

  const deleteLog = async (index) => {
    const updated = stateRef.current.logs.filter((_, i) => i !== index);
    setLogs(updated);
    await persistData(updated, stateRef.current.prs, stateRef.current.skills);
    showToast("Session removed");
  };

  const addPR = async (testId, val) => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = stateRef.current.prs[testId] || [];
    const updatedPRs = {
      ...stateRef.current.prs,
      [testId]: [...existing, { d: today, v: val }].sort((a, b) => (a.d < b.d ? -1 : 1))
    };
    setPrs(updatedPRs);
    await persistData(stateRef.current.logs, updatedPRs, stateRef.current.skills);
    showToast("Personal record saved");
  };

  const setProgressiveSkill = async (skillId, levelIdx) => {
    const sObj = SKILLS.find((item) => item.id === skillId);
    const total = sObj?.lv?.length || 8;
    const current = stateRef.current.skills[skillId] || [];

    let nextArr;
    if (current[levelIdx]) {
      nextArr = Array.from({ length: total }, (_, i) => i < levelIdx);
      showToast(levelIdx === 0 ? `Reset ${sObj?.n || "skill"}` : `Set to Level ${levelIdx}`);
    } else {
      nextArr = Array.from({ length: total }, (_, i) => i <= levelIdx);
      showToast(`Level ${levelIdx + 1} mastered`);
    }

    const updatedSkills = { ...stateRef.current.skills, [skillId]: nextArr };
    setSkills(updatedSkills);
    await persistData(stateRef.current.logs, stateRef.current.prs, updatedSkills);
    return nextArr;
  };

  const advanceSkill = async (skillId) => {
    const sObj = SKILLS.find((item) => item.id === skillId);
    if (!sObj) return 0;
    const total = sObj.lv.length;
    const current = stateRef.current.skills[skillId] || [];
    const currentMastered = current.filter(Boolean).length;
    if (currentMastered >= total) {
      showToast(`${sObj.n} is 100% mastered`);
      return currentMastered;
    }
    const nextArr = Array.from({ length: total }, (_, i) => i <= currentMastered);
    const updatedSkills = { ...stateRef.current.skills, [skillId]: nextArr };
    setSkills(updatedSkills);
    await persistData(stateRef.current.logs, stateRef.current.prs, updatedSkills);
    showToast(`${sObj.n} advanced to Level ${currentMastered + 1}`);
    return currentMastered + 1;
  };

  const toggleSkill = (skillId, levelIdx) => setProgressiveSkill(skillId, levelIdx);

  const getStreak = () => computeStreak(logs);

  const getSkillsPct = () => computeSkillsMastery(skills, SKILLS).pct;

  const saveCustomRoutine = async (routine) => {
    const routineItem = {
      id: routine.id || `custom_${Date.now()}`,
      n: routine.n || "My Custom Routine",
      cat: routine.cat || "calis",
      lv: routine.lv || 2,
      mins: routine.mins || Math.max(10, (routine.ex || []).length * 6),
      tag: routine.tag || `Custom · ${(routine.ex || []).length} Exercises`,
      isCustom: true,
      ex: routine.ex || [],
      createdAt: routine.createdAt || new Date().toISOString()
    };

    const updated = [routineItem, ...customRoutines.filter((r) => r.id !== routineItem.id)];
    setCustomRoutines(updated);

    const scope = user ? user.uid : "guest";
    try {
      localStorage.setItem(`forge.custom_routines_${scope}`, JSON.stringify(updated));
      if (user) {
        const userRef = doc(db, USERS_COLLECTION, user.uid);
        await setDoc(userRef, { customRoutines: updated }, { merge: true }).catch(() => {});
      }
    } catch {
      // ignore
    }

    showToast(`Saved "${routineItem.n}"`);
    return routineItem;
  };

  const deleteCustomRoutine = async (routineId) => {
    const updated = customRoutines.filter((r) => r.id !== routineId);
    setCustomRoutines(updated);

    const scope = user ? user.uid : "guest";
    try {
      localStorage.setItem(`forge.custom_routines_${scope}`, JSON.stringify(updated));
      if (user) {
        const userRef = doc(db, USERS_COLLECTION, user.uid);
        await setDoc(userRef, { customRoutines: updated }, { merge: true }).catch(() => {});
      }
    } catch {
      // ignore
    }

    showToast("Custom routine deleted");
  };

  const startWorkout = (workoutOrId) => {
    let w = null;
    if (typeof workoutOrId === "object" && workoutOrId !== null) {
      w = workoutOrId;
    } else {
      w =
        WORKOUTS.find((item) => item.id === workoutOrId) ||
        customRoutines.find((item) => item.id === workoutOrId);
    }
    if (!w) return;
    setActiveSession(w);
  };

  return (
    <FitnessContext.Provider
      value={{
        logs,
        prs,
        skills,
        customRoutines,
        saveCustomRoutine,
        deleteCustomRoutine,
        sound,
        setSound: (val) => {
          setSound(val);
          try {
            localStorage.setItem("forge.sound", JSON.stringify(val));
          } catch {
            // ignore
          }
        },
        toastMsg,
        showToast,
        playBeep,
        addLog,
        deleteLog,
        addPR,
        toggleSkill,
        setProgressiveSkill,
        advanceSkill,
        getStreak,
        getSkillsPct,
        activeSession,
        setActiveSession,
        startWorkout,
        clearAllLogs
      }}
    >
      {children}
      {toastMsg && (
        <div role="status" aria-live="polite" className="toast show">
          {toastMsg}
        </div>
      )}
    </FitnessContext.Provider>
  );
}
