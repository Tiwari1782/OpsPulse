const User = require("../models/User.model");

async function inviteUserController(req, res) {
  // admin's org
  const orgId = req.user.orgId;
  if (!orgId) return res.status(400).json({ error: { message: "Admin has no orgId" } });

  const { email, phone, role } = req.body || {};

  if (!email && !phone) {
    return res.status(400).json({ error: { message: "email or phone is required" } });
  }

  const safeRole = role === "admin" ? "admin" : "user";

  const query = { orgId };
  if (email) query.email = String(email).trim().toLowerCase();
  if (phone) query.phone = String(phone).trim();

  let user = await User.findOne(query);

  if (!user) {
    user = await User.create({
      orgId,
      role: safeRole,
      email: email ? String(email).trim().toLowerCase() : null,
      phone: phone ? String(phone).trim() : null,
      status: "active",
      isEmailVerified: false,
      isPhoneVerified: false,
    });
  } else {
    // allow updating role if you invite again
    user.role = safeRole;
    await user.save();
  }

  res.json({
    ok: true,
    user: {
      id: user._id,
      orgId: user.orgId,
      role: user.role,
      email: user.email,
      phone: user.phone,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      isPhoneVerified: user.isPhoneVerified,
    },
  });
}

module.exports = { inviteUserController };