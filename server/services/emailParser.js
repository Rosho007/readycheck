// Known technologies to look for in the email
const TECH_KEYWORDS = [
  "MongoDB", "Express", "React", "Node", "Next.js", "TypeScript", "Python",
  "Django", "Flask", "Java", "Spring", "PostgreSQL", "MySQL", "Docker",
  "Kubernetes", "AWS", "Firebase", "Tailwind",
];

// Makes "." in "Next.js" safe to use inside a search pattern
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "within 72 hours", "in 72 hrs", "within 3 days" -> hours
function extractDeadlineHours(text) {
  const hours = text.match(/(?:within|in|next)\s+(\d+)\s*(?:hours?|hrs?)\b/i);
  if (hours) return Number(hours[1]);

  const days = text.match(/(?:within|in|next)\s+(\d+)\s*days?\b/i);
  if (days) return Number(days[1]) * 24;

  return null;
}

// "Code quality and maintainability – 20%" -> { label, percent: 20 }
function extractWeights(text) {
  const weights = [];
  const regex = /^\s*(?:[•\-*]\s*)?(.+?)\s*[–—-]\s*(\d{1,3})\s*%\s*$/gm;
  let match;
  while ((match = regex.exec(text)) !== null) {
    weights.push({ label: match[1].trim(), percent: Number(match[2]) });
  }
  return weights;
}

// Bullet or numbered lines become checklist items
function extractChecklist(text) {
  const items = [];
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*(?:[•\-*]|\d+[.)])\s+(.+)$/);
    if (!match) continue;
    const itemText = match[1].trim();
    if (/\d+\s*%/.test(itemText)) continue; // skip evaluation weights
   if (itemText.split(/\s+/).length < 3) continue;   // skip short lines like "React.js"
    items.push({ text: itemText, done: false });
  }
  return items;
}

// Finds which known technologies are mentioned
function extractTechStack(text) {
  return TECH_KEYWORDS.filter((tech) =>
    new RegExp(`\\b${escapeRegex(tech)}\\b`, "i").test(text)
  );
}

// Main function: runs all the checks on the email text
function parseAssessmentEmail(text) {
  const weights = extractWeights(text);
  const totalWeight = weights.reduce((sum, w) => sum + w.percent, 0);

  return {
    deadlineHours: extractDeadlineHours(text),
    techStack: extractTechStack(text),
    weights,
    weightsValid: weights.length === 0 || totalWeight === 100,
    checklist: extractChecklist(text),
  };
}

module.exports = { parseAssessmentEmail };