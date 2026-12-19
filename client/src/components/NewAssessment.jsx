import { useState } from "react";
import { api } from "../api";

// Form to paste an assessment email and save it
export default function NewAssessment({ onCreated }) {
  const [form, setForm] = useState({ company: "", role: "", rawText: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Check the input before sending it to the server
    if (!form.company.trim() || !form.role.trim()) {
      return setError("Company and role are required.");
    }
    if (form.rawText.trim().length < 50) {
      return setError("Please paste the full assessment email (at least 50 characters).");
    }

    setSaving(true);
    try {
      const { assessment, warnings } = await api.createAssessment(form);
      onCreated(assessment, warnings);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>New assessment</h2>

      <label>
        Company
        <input value={form.company} onChange={update("company")} placeholder="e.g. Frigga Cloud Labs" />
      </label>

      <label>
        Role
        <input value={form.role} onChange={update("role")} placeholder="e.g. Software Developer Intern" />
      </label>

      <label>
        Assessment email
        <textarea
          rows={12}
          value={form.rawText}
          onChange={update("rawText")}
          placeholder="Paste the full assessment email here..."
        />
      </label>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Reading email..." : "Create checklist"}
      </button>
    </form>
  );
}