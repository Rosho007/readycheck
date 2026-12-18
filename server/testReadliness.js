// Checks the ReadyCheck repo itself and prints the readiness score
const BASE = "http://localhost:5000/api/assessments";
const REPO_URL = "https://github.com/Rosho007/readycheck";

async function main() {
  // 1. Get the saved assessments and use the first one
  const list = await (await fetch(BASE)).json();
  if (!list.length) return console.log("No assessments found. Run testRequest.js first.");
  const id = list[0]._id;

  // 2. Run the readiness check
  const res = await fetch(`${BASE}/${id}/readiness`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repoUrl: REPO_URL }),
  });
  const data = await res.json();

  console.log("Status:", res.status);
  if (!res.ok) return console.log(data);

  console.log(`\nRepo: ${data.repo}`);
  console.log(`Readiness score: ${data.score}/100\n`);
  for (const c of data.checks) {
    console.log(`${c.passed ? "PASS" : "FIX "}  ${c.label} (${c.earned}/${c.points}) - ${c.detail}`);
  }
}

main().catch((err) => console.error("Request failed:", err.message));