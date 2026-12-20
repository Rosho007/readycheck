require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const assessmentRoutes = require("./routes/assessmentRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(cors());
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/assessments", assessmentRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is missing. Copy server/.env.example to server/.env and fill it in.");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error("DB connection failed:", err.message));