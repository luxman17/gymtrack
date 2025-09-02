import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";

const EXERCISES = ["Bench Press", "Lat Pulldown", "Squat", "Deadlift", "Overhead Press"];

export default function FriendLeaderboard() {
  const [exercise, setExercise] = useState(EXERCISES[0]);
  const [rows, setRows] = useState([]);
  const [shareToken, setShareToken] = useState("");

  async function load() {
    const { data, error } = await supabase.rpc("get_friend_leaderboard", { p_exercise: exercise });
    if (error) return alert(error.message);
    setRows(data || []);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [exercise]);

  async function createShare(hours = 72) {
    const expires = new Date(Date.now() + hours * 3600 * 1000).toISOString();
    const { data, error } = await supabase.rpc("create_leaderboard_share", { p_exercise: exercise, p_expires_at: expires });
    if (error) return alert(error.message);
    setShareToken(data);
  }

  const shareUrl = useMemo(() => {
    if (!shareToken) return "";
    const base = window.location.origin;
    return `${base}/share/${shareToken}`;
  }, [shareToken]);

  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 12, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <h3 style={{ margin: 0 }}>Friend Leaderboard</h3>
        <select value={exercise} onChange={(e) => setExercise(e.target.value)} style={{ marginLeft: "auto" }}>
          {EXERCISES.map((ex) => <option key={ex} value={ex}>{ex}</option>)}
        </select>
        <button onClick={() => createShare(72)}>Create share link</button>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr><Th>#</Th><Th>Name</Th><Th>Max ({exercise})</Th></tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><Td colSpan={3}>No entries yet. Make sure friends accepted and opted in.</Td></tr>
          ) : rows.map((r) => (
            <tr key={r.user_id} style={{ borderTop: "1px solid #eee" }}>
              <Td>{r.rank}</Td>
              <Td>{r.display_name}</Td>
              <Td>{r.max_weight}</Td>
            </tr>
          ))}
        </tbody>
      </table>

      {shareUrl && (
        <div style={{ marginTop: 10, fontSize: 13 }}>
          Public (expires): <a href={shareUrl}>{shareUrl}</a>
        </div>
      )}
    </div>
  );
}

function Th({ children }) {
  return <th style={{ textAlign: "left", padding: "6px 6px", fontSize: 13, opacity: 0.7 }}>{children}</th>;
}
function Td({ children, colSpan }) {
  return <td colSpan={colSpan} style={{ padding: "8px 6px", fontSize: 13 }}>{children}</td>;
}
