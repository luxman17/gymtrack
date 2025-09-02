import { useEffect, useState } from "react";

export default function LogForm({ exercises, onAdd, prefill }) {
  const [form, setForm] = useState({
    exercise: exercises[0],
    weight: "",
    reps: "",
    date: new Date().toISOString().slice(0, 10),
  });

  // When prefill (e.g., reps) arrives from RepCoach, update the form
  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({
      ...f,
      reps: prefill.reps ?? f.reps,
      // you could also prefill weight later if you compute suggestions
    }));
  }, [prefill]);

  function submit(e) {
    e.preventDefault();
    onAdd(form);
    setForm((f) => ({ ...f, weight: "", reps: "" }));
  }

  return (
    <form
      onSubmit={submit}
      style={{
        display: "grid",
        gap: "0.75rem",
        gridTemplateColumns: "1fr 1fr 1fr 1fr auto",
        alignItems: "end",
        marginBottom: "1.25rem",
      }}
    >
      <label style={{ display: "grid" }}>
        <span>Exercise</span>
        <select
          value={form.exercise}
          onChange={(e) => setForm({ ...form, exercise: e.target.value })}
        >
          {exercises.map((ex) => (
            <option key={ex} value={ex}>{ex}</option>
          ))}
        </select>
      </label>

      <label style={{ display: "grid" }}>
        <span>Weight</span>
        <input
          type="number"
          inputMode="decimal"
          placeholder="e.g. 135"
          value={form.weight}
          onChange={(e) => setForm({ ...form, weight: e.target.value })}
        />
      </label>

      <label style={{ display: "grid" }}>
        <span>Reps</span>
        <input
          type="number"
          placeholder="e.g. 5"
          value={form.reps}
          onChange={(e) => setForm({ ...form, reps: e.target.value })}
        />
      </label>

      <label style={{ display: "grid" }}>
        <span>Date</span>
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
      </label>

      <button type="submit" style={{ height: 40 }}>Add Set</button>
    </form>
  );
}
