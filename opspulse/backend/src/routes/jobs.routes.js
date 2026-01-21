const express = require("express");
const { auth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/rbac.middleware");
const {
  createJobController,
  listJobsController,
  getJobController,
  updateChecklistItemController,
} = require("../controllers/jobs.controller");

const router = express.Router();

// both admin and user can list their relevant jobs
router.get("/", auth(true), listJobsController);

// admin creates jobs
router.post("/", auth(true), requireRole("admin"), createJobController);

// view job
router.get("/:id", auth(true), getJobController);

// technician/admin updates checklist item
router.patch("/:id/checklist", auth(true), updateChecklistItemController);

module.exports = router;