const Org = require("../models/Org.model");
const User = require("../models/User.model");
const { slugify } = require("../utils/slug");
const { env } = require("../config/env");
const { signAccessToken, issueRefreshToken, refreshCookieOptions } = require("../services/token.service");

async function bootstrapAdminController(req, res) {
  if (env.NODE_ENV !== "development") {
    return res.status(404).json({ error: { message: "Not found" } });
  }

  const { orgName, adminEmail, adminPhone } = req.body || {};
  if (!orgName || !adminEmail) {
    return res.status(400).json({ error: { message: "orgName and adminEmail required" } });
  }

  const slug = slugify(orgName);

  let org = await Org.findOne({ slug });
  if (!org) {
    org = await Org.create({ name: orgName, slug, plan: "free", subscriptionStatus: "inactive" });
  }

  let admin = await User.findOne({ orgId: org._id, email: adminEmail.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      orgId: org._id,
      role: "admin",
      email: adminEmail.toLowerCase(),
      phone: adminPhone || null,
      isEmailVerified: true,
      isPhoneVerified: Boolean(adminPhone),
      status: "active",
      lastLoginAt: new Date(),
    });
  } else {
    admin.role = "admin";
    admin.isEmailVerified = true;
    admin.lastLoginAt = new Date();
    await admin.save();
  }

  const accessToken = signAccessToken(admin);
  const { token: refreshToken } = await issueRefreshToken({
    userId: admin._id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  res.cookie(process.env.COOKIE_NAME || "opspulse_rt", refreshToken, refreshCookieOptions());
  res.json({
    ok: true,
    org: { id: org._id, name: org.name, slug: org.slug },
    user: { id: admin._id, role: admin.role, email: admin.email, phone: admin.phone },
    accessToken,
  });
}

module.exports = { bootstrapAdminController };