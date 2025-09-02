export default function LogsTable({ logs, onDelete }) {
  return (
    <section>
      <h2>Logs</h2>
      {logs.length === 0 ? (
        <p>No logs yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Exercise</Th>
              <Th>Weight</Th>
              <Th>Reps</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} style={{ borderTop: "1px solid #eee" }}>
                <Td>{l.date}</Td>
                <Td>{l.exercise}</Td>
                <Td>{l.weight}</Td>
                <Td>{l.reps}</Td>
                <Td>
                  <button onClick={() => onDelete(l.id)} style={{ fontSize: 12 }}>
                    Delete
                  </button>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function Th({ children }) {
  return <th style={{ textAlign: "left", padding: "8px 6px", fontSize: 13, opacity: 0.7 }}>{children}</th>;
}

function Td({ children }) {
  return <td style={{ padding: "10px 6px", fontSize: 14 }}>{children}</td>;
}
