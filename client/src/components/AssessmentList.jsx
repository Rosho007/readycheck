import { useEffect, useState } from "react";
import { api } from "../api";

// Shows "Due 21 Dec, 10:05 am" in the user's own time zone
function formatDue(dueAt) {
  if (!dueAt) return "No deadline";
  return "Due " + new Date(dueAt).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AssessmentList({ onOpen, onNew }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .listAssessments()
      .then(setItems)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">Could not load assessments: {error}</p>;
  if (!items) return <p>Loading...</p>;

  return (
    <div>
      <div className="row space">
        <h2>Your assessments</h2>
        <button onClick={onNew}>+ New assessment</button>
      </div>

      {items.length === 0 && (
        <div className="card">
          <p className="muted">No assessments yet. Paste your first assessment email to get started.</p>
        </div>
      )}

      {items.map((a) => {
        const done = a.checklist.filter((item) => item.done).length;
        return (
          <button key={a._id} className="card item" onClick={() => onOpen(a._id)}>
            <div>
              <strong>{a.company}</strong>
              <p className="muted">{a.role}</p>
            </div>
            <div className="meta">
              <span>{formatDue(a.dueAt)}</span>
              <span>Checklist {done}/{a.checklist.length}</span>
              <span>Readiness {a.readiness?.score != null ? `${a.readiness.score}/100` : "not checked"}</span>
              <span className="tag">{a.status.replace("_", " ")}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}