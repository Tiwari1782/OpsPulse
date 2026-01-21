const User = require("../models/User.model");

async function listOrgUsersController(req, res) {
  const orgId = req.user.orgId;
  if (!orgId) return res.status(400).json({ error: { message: "Missing orgId" } });

  const { role, status } = req.query;

  const query = { orgId };
  if (role) query.role = role;
  if (status) query.status = status;

  const users = await User.find(query)
    .select("_id email phone role status isEmailVerified isPhoneVerified createdAt lastLoginAt")
    .sort({ createdAt: -1 })
    .limit(500);

  res.json({ ok: true, users });
}

module.exports = { listOrgUsersController };