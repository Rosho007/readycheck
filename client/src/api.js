// All calls to the backend in one place
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  listAssessments: () => request("/assessments"),
  getAssessment: (id) => request(`/assessments/${id}`),
  createAssessment: (body) =>
    request("/assessments", { method: "POST", body: JSON.stringify(body) }),
  toggleItem: (id, itemId) =>
    request(`/assessments/${id}/checklist/${itemId}`, { method: "PATCH" }),
  updateStatus: (id, status) =>
    request(`/assessments/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  checkReadiness: (id, repoUrl) =>
    request(`/assessments/${id}/readiness`, { method: "POST", body: JSON.stringify({ repoUrl }) }),
};