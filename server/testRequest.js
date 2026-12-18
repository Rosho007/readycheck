// Sends a sample assessment email to the running server and prints the result
const body = {
  company: "Frigga Cloud Labs",
  role: "Software Developer Intern",
  receivedAt: "2026-12-18T10:05:00+05:30",
  rawText: `Please build a small application using the MERN stack: MongoDB, Express.js, React.js, Node.js.

Development Requirements
• Identify a practical problem your application will solve.
• Build a functional frontend using React.js.
• Develop backend APIs using Node.js and Express.js.
• Integrate MongoDB for data storage.

Evaluation
• Technical skills and implementation – 25%
• Code quality and maintainability – 20%
• Problem-solving abilities – 15%
• AI tool usage – 15%
• Application functionality and testing – 10%
• GitHub repository and documentation – 10%
• Independent understanding of the implementation – 5%

Please share your public GitHub repository link within 72 hours of receiving this email.`,
};

fetch("http://localhost:5000/api/assessments", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
})
  .then(async (res) => {
    console.log("Status:", res.status);
    console.log(JSON.stringify(await res.json(), null, 2));
  })
  .catch((err) => console.error("Request failed:", err.message));