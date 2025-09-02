import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useMemo } from "react";

export default function ProgressChart({
  logs,
  exercises,
  selectedExercise,
  onSelectExercise,
  prForSelected,
}) {
  const chartData = useMemo(() => {
    return logs
      .filter((l) => l.exercise === selectedExercise)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
      .map((l) => ({
        date: l.date,
        weight: Number(l.weight),
        reps: Number(l.reps),
      }));
  }, [logs, selectedExercise]);

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
        <h2 style={{ margin: 0 }}>Progress Chart</h2>
        <select
          value={selectedExercise}
          onChange={(e) => onSelectExercise(e.target.value)}
          style={{ marginLeft: "auto" }}
        >
          {exercises.map((ex) => (
            <option key={ex} value={ex}>{ex}</option>
          ))}
        </select>
      </div>

      <div style={{ height: 320, border: "1px solid #eee", borderRadius: 12, padding: "0.5rem 0.75rem", marginBottom: "1rem" }}>
        {chartData.length === 0 ? (
          <div style={{ padding: "0.75rem" }}>No data yet for <strong>{selectedExercise}</strong>. Log a set to see your chart.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 5, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value, name) => {
                  if (name === "weight") return [`${value}`, "Weight"];
                  if (name === "reps") return [`${value}`, "Reps"];
                  return [value, name];
                }}
                labelFormatter={(l) => `Date: ${l}`}
              />
              <Line type="monotone" dataKey="weight" dot strokeWidth={2} />
              {prForSelected > 0 && (
                <ReferenceLine y={prForSelected} strokeDasharray="4 4" />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </>
  );
}
