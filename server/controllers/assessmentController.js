const mongoose = require("mongoose");
const Assessment = require("../models/Assessment");
const { parseAssessmentEmail } = require("../services/emailParser");
const { checkRepo } = require("../services/repoChecker");

const STATUSES = ["received", "in_progress", "submitted", "interview", "offer", "rejected"];
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/assessments  -> paste an email, save the parsed assessment
exports.createAssessment = async (req, res, next) => {
  try {
    const { company, role, rawText, receivedAt } = req.body;

    if (!company || !role) {
      return res.status(400).json({ error: "Company and role are required." });
    }
        if (rawText.length > 20000) {
      return res.status(400).json({ error: "The email is too long (maximum 20,000 characters)." });
    
    }

        if (rawText.length > 20000) {
      return res.status(400).json({ error: "The email is too long (maximum 20,000 characters)." });
    }

    const received = receivedAt ? new Date(receivedAt) : new Date();
    if (isNaN(received)) {
      return res.status(400).json({ error: "receivedAt is not a valid date." });
    }

    const parsed = parseAssessmentEmail(rawText);
    const dueAt = parsed.deadlineHours
      ? new Date(received.getTime() + parsed.deadlineHours * 60 * 60 * 1000)
      : null;

    const assessment = await Assessment.create({
      company,
      role,
      rawText,
      receivedAt: received,
      dueAt,
      techStack: parsed.techStack,
      weights: parsed.weights,
      checklist: parsed.checklist,
    });

    const warnings = parsed.weightsValid ? [] : ["Evaluation weights do not add up to 100%."];
    res.status(201).json({ assessment, warnings });
  } catch (err) {
    next(err);
  }
};

// GET /api/assessments  -> list all, nearest deadline first
exports.getAssessments = async (req, res, next) => {
  try {
    const list = await Assessment.find().select("-rawText").sort({ dueAt: 1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
};

// GET /api/assessments/:id  -> one assessment
exports.getAssessmentById = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id." });
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ error: "Assessment not found." });
    res.json(assessment);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/assessments/:id/checklist/:itemId  -> tick / untick an item
exports.toggleChecklistItem = async (req, res, next) => {
  try {
    const { id, itemId } = req.params;
    if (!validId(id) || !validId(itemId)) return res.status(400).json({ error: "Invalid id." });

    const assessment = await Assessment.findById(id);
    if (!assessment) return res.status(404).json({ error: "Assessment not found." });

    const item = assessment.checklist.id(itemId);
    if (!item) return res.status(404).json({ error: "Checklist item not found." });

    item.done = !item.done;
    await assessment.save();
    res.json(assessment);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/assessments/:id/status  -> change status
exports.updateStatus = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id." });
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(", ")}` });
    }
    const assessment = await Assessment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!assessment) return res.status(404).json({ error: "Assessment not found." });
    res.json(assessment);
  } catch (err) {
    next(err);
  }
};

// POST /api/assessments/:id/readiness  -> check a GitHub repo and save the score
exports.checkReadiness = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid id." });

    const { repoUrl } = req.body;
    if (!repoUrl || !repoUrl.trim()) {
      return res.status(400).json({ error: "repoUrl is required." });
    }

    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ error: "Assessment not found." });

    const result = await checkRepo(repoUrl, assessment.dueAt);

    assessment.repoUrl = repoUrl.trim();
    assessment.readiness = { score: result.score, checkedAt: result.checkedAt };
    await assessment.save();

    res.json(result);
  } catch (err) {
    next(err);
  }
};