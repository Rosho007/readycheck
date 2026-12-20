const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
            rawText: { type: String, required: true, minlength: 50, maxlength: 20000 },
    receivedAt: { type: Date, required: true },
    dueAt: { type: Date },
    techStack: [String],
    weights: [{ label: String, percent: Number, _id: false }],
    checklist: [
      {
        text: { type: String, required: true },
        done: { type: Boolean, default: false },
      },
    ],
    status: {
      type: String,
      enum: ["received", "in_progress", "submitted", "interview", "offer", "rejected"],
      default: "received",
    },
    repoUrl: { type: String, trim: true },
    readiness: {
      score: { type: Number, min: 0, max: 100 },
      checkedAt: { type: Date },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);