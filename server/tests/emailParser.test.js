const { test } = require("node:test");
const assert = require("node:assert");
const { parseAssessmentEmail } = require("../services/emailParser");

// ---------- Deadline ----------
test("deadline: 'within 72 hours' gives 72", () => {
  const result = parseAssessmentEmail("Please submit within 72 hours of receiving this email.");
  assert.strictEqual(result.deadlineHours, 72);
});

test("deadline: 'in 48 hrs' gives 48", () => {
  const result = parseAssessmentEmail("Send your repo link in 48 hrs.");
  assert.strictEqual(result.deadlineHours, 48);
});

test("deadline: 'within 3 days' is converted to 72 hours", () => {
  const result = parseAssessmentEmail("Complete the task within 3 days.");
  assert.strictEqual(result.deadlineHours, 72);
});

test("deadline: no deadline in the email gives null", () => {
  const result = parseAssessmentEmail("Please submit your work when it is ready.");
  assert.strictEqual(result.deadlineHours, null);
});

// ---------- Tech stack ----------
test("tech stack: finds MongoDB, Express, React and Node", () => {
  const result = parseAssessmentEmail("Use MongoDB, Express.js, React.js and Node.js for this project.");
  assert.deepStrictEqual(result.techStack, ["MongoDB", "Express", "React", "Node"]);
});

test("tech stack: no known technology gives an empty list", () => {
  const result = parseAssessmentEmail("Write a short essay about teamwork.");
  assert.deepStrictEqual(result.techStack, []);
});

// ---------- Evaluation weights ----------
test("weights: reads each weight and marks 100% as valid", () => {
  const email = "• Code quality – 60%\n• Testing – 40%";
  const result = parseAssessmentEmail(email);
  assert.deepStrictEqual(result.weights, [
    { label: "Code quality", percent: 60 },
    { label: "Testing", percent: 40 },
  ]);
  assert.strictEqual(result.weightsValid, true);
});

test("weights: total other than 100% is marked invalid", () => {
  const email = "• Code quality – 50%\n• Testing – 30%";
  const result = parseAssessmentEmail(email);
  assert.strictEqual(result.weightsValid, false);
});

// ---------- Checklist ----------
test("checklist: keeps bullet and numbered requirements", () => {
  const email = "• Build a functional frontend using React.js.\n1. Write clear setup instructions";
  const result = parseAssessmentEmail(email);
  assert.deepStrictEqual(
    result.checklist.map((item) => item.text),
    ["Build a functional frontend using React.js.", "Write clear setup instructions"]
  );
  assert.ok(result.checklist.every((item) => item.done === false));
});

test("checklist: skips short lines and percentage lines", () => {
  const email = "• React.js\n• Testing – 10%\n• Integrate MongoDB for data storage.";
  const result = parseAssessmentEmail(email);
  assert.deepStrictEqual(
    result.checklist.map((item) => item.text),
    ["Integrate MongoDB for data storage."]
  );
});

// ---------- Empty email ----------
test("empty email returns safe empty results", () => {
  const result = parseAssessmentEmail("");
  assert.strictEqual(result.deadlineHours, null);
  assert.deepStrictEqual(result.techStack, []);
  assert.deepStrictEqual(result.weights, []);
  assert.deepStrictEqual(result.checklist, []);
  assert.strictEqual(result.weightsValid, true);
});