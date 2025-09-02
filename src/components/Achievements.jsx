export default function Achievements({ achievements, justUnlocked }) {
  return (
    <section style={{ marginBottom: "1rem" }}>
      {justUnlocked.length > 0 && (
        <div style={{ background: "#e8fff1", border: "1px solid #b7f5cf", padding: "0.75rem 1rem", borderRadius: 10, marginBottom: "1rem" }}>
          <strong>🏅 New achievement(s):</strong> {justUnlocked.join(", ")}
        </div>
      )}

      <h2>Achievements</h2>
      {achievements.length === 0 ? (
        <p>No achievements yet. Log a set to start earning!</p>
      ) : (
        <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem", listStyle: "none", padding: 0 }}>
          {achievements.map((a) => (
            <li key={a.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: "0.75rem 1rem" }}>
              <div style={{ fontSize: 18 }}>🏅 {a.title}</div>
              <div style={{ fontSize: 13, opacity: 0.75 }}>{a.description}</div>
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>
                Earned: {new Date(a.earnedAt).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
