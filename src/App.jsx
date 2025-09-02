import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { supabase } from "./supabaseClient";
import FriendsPanel from "./components/FriendsPanel";
import FriendLeaderboard from "./components/FriendLeaderboard";


import Auth from "./Auth";
import LogForm from "./components/LogForm";
import StatsBar from "./components/StatsBar";
import ProgressChart from "./components/ProgressChart";
import Achievements from "./components/Achievements";
import LogsTable from "./components/LogsTable";

const DEFAULT_EXERCISES = [
  "Bench Press",
  "Lat Pulldown",
  "Squat",
  "Deadlift",
  "Overhead Press",
];

export default function App() {
  // auth session
  const [session, setSession] = useState(null);

  // app state
  const [logs, setLogs] = useState([]);
  const [achievements, setAchievements] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gym_achievements") || "[]"); }
    catch { return []; }
  });
  const [selectedExercise, setSelectedExercise] = useState(DEFAULT_EXERCISES[0]);
  const [justUnlocked, setJustUnlocked] = useState([]);

  // session listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // load logs for the signed-in user
  async function loadLogs() {
    const { data, error } = await supabase
      .from("logs")
      .select("*")
      .order("date", { ascending: true })
      .order("created_at", { ascending: true });
    if (!error) setLogs(data || []);
  }
  
  useEffect(() => {
    if (session) loadLogs();
  }, [session]);

  // realtime refresh (RLS will scope to this user)
  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel("logs-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "logs" }, loadLogs)
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [session]);

  // persist achievements locally (keep it simple for now)
  useEffect(() => {
    localStorage.setItem("gym_achievements", JSON.stringify(achievements));
  }, [achievements]);

  // derived helpers
  const maxByExercise = useMemo(() => {
    const map = {};
    for (const l of logs) {
      const w = Number(l.weight) || 0;
      map[l.exercise] = Math.max(map[l.exercise] || 0, w);
    }
    return map;
  }, [logs]);

  const prForSelected = maxByExercise[selectedExercise] || 0;

  // achievements (client-side for now)
  function hasAch(id) {
    return achievements.some((a) => a.id === id);
  }
  function award(ach) {
    if (!hasAch(ach.id)) {
      setAchievements((prev) => [...prev, { ...ach, earnedAt: new Date().toISOString() }]);
      setJustUnlocked((prev) => [...prev, ach.title]);
    }
  }
  function checkAchievements(newLogs, newLog) {
    if (newLogs.length === 1) {
      award({ id: "first_log", title: "First Log!", description: "Logged your first set." });
    }
    if (newLogs.length >= 5 && !hasAch("five_logs")) {
      award({ id: "five_logs", title: "5 Logs", description: "Logged 5 total sets." });
    }
    const prevMax = logs
      .filter((l) => l.exercise === newLog.exercise)
      .reduce((m, l) => Math.max(m, Number(l.weight) || 0), 0);
    if ((Number(newLog.weight) || 0) > prevMax) {
      award({
        id: `pr_${newLog.exercise}_${newLog.weight}`,
        title: `New PR: ${newLog.exercise}`,
        description: `Hit ${newLog.weight} on ${newLog.exercise}.`,
      });
    }
    const dateSet = new Set(newLogs.map((l) => l.date));
    const dates = Array.from(dateSet).sort();
    const asDate = (s) => new Date(s + "T00:00:00");
    for (let i = 0; i < dates.length; i++) {
      const d0 = asDate(dates[i]);
      const d1 = new Date(d0); d1.setDate(d0.getDate() + 1);
      const d2 = new Date(d0); d2.setDate(d0.getDate() + 2);
      const fmt = (d) => d.toISOString().slice(0, 10);
      if (dateSet.has(fmt(d0)) && dateSet.has(fmt(d1)) && dateSet.has(fmt(d2))) {
        award({ id: "streak_3", title: "3-Day Streak", description: "Logged workouts 3 days in a row." });
        break;
      }
    }
  }

  // actions (DB is source of truth for logs)
  async function addLog(partial) {
    setJustUnlocked([]);
    const weight = Number(partial.weight);
    const reps = Number(partial.reps);
    if (!partial.exercise) return alert("Pick an exercise.");
    if (!weight || weight <= 0) return alert("Enter a valid weight.");
    if (!reps || reps <= 0) return alert("Enter valid reps.");

    const toInsert = { exercise: partial.exercise, weight, reps, date: partial.date };
    const { data, error } = await supabase.from("logs").insert(toInsert).select().single();
    if (error) return alert(error.message);

    const newLogs = [...logs, data].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    setLogs(newLogs);
    checkAchievements(newLogs, data);
    setSelectedExercise(data.exercise);
  }

  async function deleteLog(id) {
    const { error } = await supabase.from("logs").delete().eq("id", id);
    if (error) return alert(error.message);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  // gate the app
  if (!session) return <Auth />;

  return (
    <div style={{ maxWidth: 1000, margin: "2rem auto", padding: "0 1rem" }}>
      <header style={{ display:"flex", alignItems:"center", gap:12, marginBottom:12 }}>
        <h1 style={{ margin: 0 }}>Gym Log + Achievements</h1>
        <div style={{ marginLeft:"auto", fontSize: 13, opacity:.8 }}>
          {session.user?.email}
        </div>
        <button onClick={signOut}>Sign out</button>
      </header>

      <LogForm exercises={DEFAULT_EXERCISES} onAdd={addLog} />

      <StatsBar
        logs={logs}
        selectedExercise={selectedExercise}
        prForSelected={prForSelected}
      />

      <ProgressChart
        logs={logs}
        exercises={DEFAULT_EXERCISES}
        selectedExercise={selectedExercise}
        onSelectExercise={setSelectedExercise}
        prForSelected={prForSelected}
      />

      <Achievements achievements={achievements} justUnlocked={justUnlocked} />

      <LogsTable logs={logs} onDelete={deleteLog} />
      <FriendsPanel user={session.user} />

      <FriendLeaderboard />     
      <footer style={{ marginTop: "2rem", fontSize: 12, opacity: 0.7 }}>
        Data: stored securely in Supabase (per-user via RLS). Achievements currently saved in your browser.
      </footer>
    </div>
  );
}
