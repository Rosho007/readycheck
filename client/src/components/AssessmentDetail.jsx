import { useEffect, useState } from "react";
import { api } from "../api";

const STATUSES = ["received", "in_progress", "submitted", "interview", "offer", "rejected"];

// "2d 5h 30m left" from the due date
function timeLeft(dueAt, now) {
  if (!dueAt) return "No deadline found in the email";
  const ms = new Date(dueAt) - now;
  if (ms <= 0) return "Deadline passed";
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  return `${Math.floor(hours / 24)}d ${hours % 24}h ${minutes}m left`;
}

function scoreClass(score) {
  if (score >= 80) return "good";
  if (score >= 50) return "ok";
  return "bad";
}

export default function AssessmentDetail({ id, onBack }) {
  const [assessment, setAssessment] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());
  const [repoUrl, setRepoUrl] = useState("");
  const [report, setReport] = useState(null);
  const [checking, setChecking] = useState(false);

  // Load the assessment when the screen opens
  useEffect(() => {
    api
      .getAssessment(id)
      .then((data) => {
        setAssessment(data);
        setRepoUrl(data.repoUrl || "");
      })
      .catch((err) => setError(err.message));
  }, [id]);

  // Update the countdown every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  async function toggleItem(itemId) {
    try {
      setAssessment(await api.toggleItem(id, itemId));
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(e) {
    try {
      setAssessment(await api.updateStatus(id, e.target.value));
    } catch (err) {
      setError(err.message);
    }
  }

  async function runCheck(e) {
    e.preventDefault();
    setError("");
    setChecking(true);
    try {
      setReport(await api.checkReadiness(id, repoUrl));
      setAssessment(await api.getAssessment(id));
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  }

  if (!assessment) return error ? <p className="error">{error}</p> : <p>Loading...</p>;

  const done = assessment.checklist.filter((item) => item.done).length;
  const total = assessment.checklist.length;
  const percent = total ? Math.round((done * 100) / total) : 0;

  return (
    <div>
      <button className="link" onClick={onBack}>← Back to all assessments</button>

      <div className="card">
        <h2>{assessment.company}</h2>
        <p className="muted">{assessment.role}</p>
        <p className="deadline">⏰ {timeLeft(assessment.dueAt, now)}</p>

        <label>
          Status
          <select value={assessment.status} onChange={changeStatus}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </select>
        </label>

        {assessment.techStack.length > 0 && (
          <div className="tags">
            {assessment.techStack.map((tech) => (
              <span key={tech} className="tag">{tech}</span>
            ))}
          </div>
        )}
      </div>

      {assessment.weights.length > 0 && (
        <div className="card">
          <h3>How you'll be scored</h3>
          {assessment.weights.map((w) => (
            <div key={w.label} className="weight">
              <span>{w.label}</span>
              <div className="bar"><div style={{ width: `${w.percent}%` }} /></div>
              <strong>{w.percent}%</strong>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h3>Checklist ({done}/{total})</h3>
        <div className="bar big"><div style={{ width: `${percent}%` }} /></div>
        {total === 0 && <p className="muted">No bullet points found in the email.</p>}
        {assessment.checklist.map((item) => (
          <label key={item._id} className={`check ${item.done ? "done" : ""}`}>
            <input type="checkbox" checked={item.done} onChange={() => toggleItem(item._id)} />
            {item.text}
          </label>
        ))}
      </div>

      <div className="card">
        <h3>Repo readiness check</h3>
        <form onSubmit={runCheck} className="row">
          <input
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/user/repo"
          />
          <button type="submit" disabled={checking || !repoUrl.trim()}>
            {checking ? "Checking..." : "Check repo"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {!report && assessment.readiness?.score != null && (
          <p className="muted">Last score: {assessment.readiness.score}/100</p>
        )}

        {report && (
          <div>
            <p className={`score ${scoreClass(report.score)}`}>{report.score}/100</p>
            {report.checks.map((c) => (
              <div key={c.id} className={`result ${c.passed ? "pass" : "fix"}`}>
                <strong>{c.passed ? "✅" : "🔧"} {c.label}</strong>
                <span> ({c.earned}/{c.points})</span>
                <p className="muted">{c.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}