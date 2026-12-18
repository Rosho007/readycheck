const GITHUB_API = "https://api.github.com";

// README sections the assessment asked for, with words that usually appear in each
const README_SECTIONS = [
  { label: "Project description", keywords: ["description", "about", "overview"] },
  { label: "Features", keywords: ["feature", "functionality"] },
  { label: "Tech stack", keywords: ["tech stack", "technologies", "built with"] },
  { label: "Setup / installation", keywords: ["setup", "installation", "install", "getting started"] },
  { label: "How to run", keywords: ["run", "usage", "start"] },
  { label: "Screenshots / demo", keywords: ["screenshot", "demo"] },
  { label: "AI usage", keywords: ["ai", "code0", "codezero"] },
];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Creates an error with an HTTP status code
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// "https://github.com/user/repo" -> { owner: "user", repo: "repo" }
function parseRepoUrl(url) {
  const match = String(url)
    .trim()
    .match(/^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/i);
  return match ? { owner: match[1], repo: match[2] } : null;
}

// Calls the GitHub API. Returns null if not found or empty.
async function githubGet(path, accept = "application/vnd.github+json") {
  const headers = { Accept: accept, "User-Agent": "ReadyCheck" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`${GITHUB_API}${path}`, { headers });
  if (res.status === 404 || res.status === 409) return null; // not found / empty repo
  if (res.status === 403 || res.status === 429) {
    throw httpError(429, "GitHub rate limit reached. Please try again in a while.");
  }
  if (!res.ok) throw httpError(502, `GitHub API error (${res.status}).`);
  return accept.includes("raw") ? res.text() : res.json();
}

async function checkRepo(repoUrl, dueAt) {
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) {
    throw httpError(400, "Please enter a valid GitHub repo URL, like https://github.com/user/repo");
  }

  const base = `/repos/${parsed.owner}/${parsed.repo}`;
  const info = await githubGet(base);
  if (!info) throw httpError(404, "Repository not found. Make sure it exists and is public.");

  // Get the file list, README text and commits at the same time
  const [tree, readme, commits] = await Promise.all([
    githubGet(`${base}/git/trees/${encodeURIComponent(info.default_branch)}?recursive=1`),
    githubGet(`${base}/readme`, "application/vnd.github.raw+json"),
    githubGet(`${base}/commits?per_page=100`),
  ]);

  const paths = tree && Array.isArray(tree.tree) ? tree.tree.map((item) => item.path) : [];
  const commitList = Array.isArray(commits) ? commits : [];
  const checks = [];

  const add = (id, label, points, earned, detail) =>
    checks.push({ id, label, points, earned, passed: earned === points, detail });

  // 1. README exists (15)
  add("readme", "README file exists", 15, readme ? 15 : 0,
    readme ? "README found." : "Add a README.md to the root of the repo.");

  // 2. README has the key sections (25, partial points)
  const text = (readme || "").toLowerCase();
  const missing = README_SECTIONS.filter(
    (s) => !s.keywords.some((k) => new RegExp(`\\b${escapeRegex(k)}s?\\b`).test(text))
  ).map((s) => s.label);
  const found = README_SECTIONS.length - missing.length;
  add("readme_sections", "README has the key sections", 25,
    Math.round((25 * found) / README_SECTIONS.length),
    missing.length ? `Missing: ${missing.join(", ")}` : "All key sections found.");

  // 3. No .env file committed (20)
  const envFiles = paths.filter((p) => /(^|\/)\.env$/.test(p));
  add("no_env", "No .env file committed", 20, envFiles.length ? 0 : 20,
    envFiles.length
      ? `Remove ${envFiles.join(", ")} from the repo and change any passwords in it.`
      : "No .env file found in the repo.");

  // 4. .gitignore exists (10)
  const hasGitignore = paths.includes(".gitignore");
  add("gitignore", ".gitignore exists", 10, hasGitignore ? 10 : 0,
    hasGitignore ? ".gitignore found." : "Add a .gitignore with node_modules and .env.");

  // 5. Tests exist (10)
  const hasTests = paths.some(
    (p) => /(^|\/)(tests?|__tests__)\//.test(p) || /\.(test|spec)\.[jt]sx?$/.test(p)
  );
  add("tests", "Tests are included", 10, hasTests ? 10 : 0,
    hasTests ? "Test files found." : "Add tests (e.g. a tests folder or *.test.js files).");

  // 6. Enough commits (10)
  add("commits", "Regular commit history (5+ commits)", 10, commitList.length >= 5 ? 10 : 0,
    `${commitList.length} commit(s) found.`);

  // 7. Last commit before the deadline (10)
  const lastDate = commitList[0]?.commit?.committer?.date;
  if (dueAt) {
    const onTime = lastDate && new Date(lastDate) <= new Date(dueAt);
    add("deadline", "Last commit before the deadline", 10, onTime ? 10 : 0,
      lastDate ? `Last commit: ${new Date(lastDate).toISOString()}` : "No commits found.");
  } else {
    add("deadline", "Last commit before the deadline", 10, 10, "No deadline set for this assessment.");
  }

  const score = checks.reduce((sum, c) => sum + c.earned, 0);
  return { repo: `${parsed.owner}/${parsed.repo}`, score, checks, checkedAt: new Date() };
}

module.exports = { checkRepo, parseRepoUrl };