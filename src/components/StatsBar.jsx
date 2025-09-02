export default function StatsBar({ logs, selectedExercise, prForSelected }) {
  const exerciseCount = new Set(logs.map(l => l.exercise)).size;

  return (
    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
      <StatCard label="Total Logs" value={logs.length} />
      <StatCard label="Exercises Tracked" value={exerciseCount} />
      <StatCard label={`PR ${selectedExercise}`} value={prForSelected} />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div style={{ border: "1px solid #eee", borderRadius: 12, padding: "0.75rem 1rem", minWidth: 140 }}>
      <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 22 }}>{value}</div>
    </div>
  );
}
