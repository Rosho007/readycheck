import { useState } from "react";
import AssessmentList from "./components/AssessmentList";
import NewAssessment from "./components/NewAssessment";
import AssessmentDetail from "./components/AssessmentDetail";

// Simple navigation: which screen is showing
export default function App() {
  const [view, setView] = useState({ page: "list" });
  const [warnings, setWarnings] = useState([]);

  const goToList = () => {
    setWarnings([]);
    setView({ page: "list" });
  };

  return (
    <div className="app">
      <header>
        <h1 onClick={goToList}>✅ ReadyCheck</h1>
        <p className="muted">Turn assessment emails into a plan, and check your repo before you submit.</p>
      </header>

      {warnings.map((w) => (
        <p key={w} className="warning">⚠️ {w}</p>
      ))}

      {view.page === "list" && (
        <AssessmentList
          onOpen={(id) => setView({ page: "detail", id })}
          onNew={() => setView({ page: "new" })}
        />
      )}

      {view.page === "new" && (
        <>
          <button className="link" onClick={goToList}>← Back</button>
          <NewAssessment
            onCreated={(assessment, newWarnings) => {
              setWarnings(newWarnings);
              setView({ page: "detail", id: assessment._id });
            }}
          />
        </>
      )}

      {view.page === "detail" && <AssessmentDetail id={view.id} onBack={goToList} />}
    </div>
  );
}