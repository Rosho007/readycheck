const express = require("express");
const c = require("../controllers/assessmentController");

const router = express.Router();

router.post("/", c.createAssessment);
router.get("/", c.getAssessments);
router.get("/:id", c.getAssessmentById);
router.patch("/:id/checklist/:itemId", c.toggleChecklistItem);
router.patch("/:id/status", c.updateStatus);
router.post("/:id/readiness", c.checkReadiness);

module.exports = router;