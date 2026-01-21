const Job = require("../models/Job.model");
const User = require("../models/User.model");
async function createJobController(req, res) {
    console.log("CREATE JOB req.user:", req.user);
    console.log("CREATE JOB req.body:", req.body);
  const orgId = req.user.orgId;
  if (!orgId) return res.status(400).json({ error: { message: "Missing orgId" } });

  const body = req.body || {};
  const title = String(body.title || "").trim();

  if (!title) return res.status(400).json({ error: { message: "title required" } });

  const { description, priority, dueAt, assignedToUserId, checklist } = body;
  // ensure assignee (if provided) belongs to same org
  if (assignedToUserId) {
    const assignee = await User.findOne({ _id: assignedToUserId, orgId }).select("_id");
    if (!assignee) return res.status(400).json({ error: { message: "Invalid assignee" } });
  }

  const job = await Job.create({
    orgId,
    title,
    description: description || "",
    priority: priority || "medium",
    dueAt: dueAt ? new Date(dueAt) : null,
    assignedToUserId: assignedToUserId || null,
    assignedByUserId: assignedToUserId ? req.user.id : null,
    checklist: Array.isArray(checklist)
      ? checklist.map((c) => ({ label: String(c.label || "").trim() })).filter((x) => x.label)
      : [],
    createdByUserId: req.user.id,
  });

  res.status(201).json({ ok: true, job });
}

async function listJobsController(req, res) {
  const orgId = req.user.orgId;
  if (!orgId) return res.status(400).json({ error: { message: "Missing orgId" } });

  const { status, mine } = req.query;

  const query = { orgId };
  if (status) query.status = status;
  if (mine === "true") query.assignedToUserId = req.user.id;

  const jobs = await Job.find(query).sort({ createdAt: -1 }).limit(200);
  res.json({ ok: true, jobs });
}

async function getJobController(req, res) {
  const orgId = req.user.orgId;
  const job = await Job.findOne({ _id: req.params.id, orgId });
  if (!job) return res.status(404).json({ error: { message: "Job not found" } });

  // technician can only view their own assigned job (admins can view all)
  if (req.user.role !== "admin") {
    if (!job.assignedToUserId || String(job.assignedToUserId) !== String(req.user.id)) {
      return res.status(403).json({ error: { message: "Forbidden" } });
    }
  }

  res.json({ ok: true, job });
}

async function updateChecklistItemController(req, res) {
  const orgId = req.user.orgId;
  const { index, done } = req.body || {};

  const job = await Job.findOne({ _id: req.params.id, orgId });
  if (!job) return res.status(404).json({ error: { message: "Job not found" } });

  // technician can only update own job (admins too)
  if (req.user.role !== "admin") {
    if (!job.assignedToUserId || String(job.assignedToUserId) !== String(req.user.id)) {
      return res.status(403).json({ error: { message: "Forbidden" } });
    }
  }

  const i = Number(index);
  if (!Number.isInteger(i) || i < 0 || i >= job.checklist.length) {
    return res.status(400).json({ error: { message: "Invalid checklist index" } });
  }

  job.checklist[i].done = Boolean(done);
  job.checklist[i].doneAt = job.checklist[i].done ? new Date() : null;

  // auto status
  if (job.checklist.length > 0) {
    const allDone = job.checklist.every((x) => x.done);
    if (allDone) {
      job.status = "done";
      job.completedAt = new Date();
    } else if (job.checklist.some((x) => x.done)) {
      job.status = "in_progress";
      job.completedAt = null;
    } else {
      job.status = "open";
      job.completedAt = null;
    }
  }

  await job.save();
  res.json({ ok: true, job });
}

module.exports = {
  createJobController,
  listJobsController,
  getJobController,
  updateChecklistItemController,
};