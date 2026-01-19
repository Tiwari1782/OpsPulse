const User = require("../models/User.model");
const { requestOtp, verifyOtp } = require("../services/otp.service");
const {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  refreshCookieOptions,
} = require("../services/token.service");
const { env } = require("../config/env");
const { getOrgBySlugOrThrow } = require("../services/org.service");

async function requestOtpController(req, res) {
  const body = req.body || {};
  const { orgSlug, channel, identifier } = body;

  if (!["email", "sms"].includes(channel)) {
    return res.status(400).json({ error: { message: "Invalid channel" } });
  }
  if (!identifier) {
    return res.status(400).json({ error: { message: "Identifier required" } });
  }

  const org = await getOrgBySlugOrThrow(orgSlug);

  const normalizedIdentifier =
    channel === "email"
      ? String(identifier).trim().toLowerCase()
      : String(identifier).trim();

  // invite-only check BEFORE sending OTP
  const userQuery =
    channel === "email"
      ? { orgId: org._id, email: normalizedIdentifier }
      : { orgId: org._id, phone: normalizedIdentifier };

  const user = await User.findOne(userQuery).select("_id status");
  if (!user) {
    return res.status(403).json({
      error: { message: "User not invited. Ask your admin to invite you." },
    });
  }
  if (user.status && user.status !== "active") {
    return res
      .status(403)
      .json({ error: { message: "Account disabled. Contact admin." } });
  }

  const result = await requestOtp({
    orgId: org._id,
    channel,
    identifier: normalizedIdentifier,
    purpose: "login",
  });

  res.json({ ok: true, expiresAt: result.expiresAt });
}

async function verifyOtpController(req, res) {
  const body = req.body || {};
  const { orgSlug, channel, identifier, otp } = body;

  if (!["email", "sms"].includes(channel)) {
    return res.status(400).json({ error: { message: "Invalid channel" } });
  }
  if (!identifier || !otp) {
    return res
      .status(400)
      .json({ error: { message: "identifier and otp required" } });
  }

  const org = await getOrgBySlugOrThrow(orgSlug);

  const normalizedIdentifier =
    channel === "email"
      ? String(identifier).trim().toLowerCase()
      : String(identifier).trim();

  await verifyOtp({
    orgId: org._id,
    channel,
    identifier: normalizedIdentifier,
    otp: String(otp).trim(),
    purpose: "login",
  });

  const userQuery =
    channel === "email"
      ? { orgId: org._id, email: normalizedIdentifier }
      : { orgId: org._id, phone: normalizedIdentifier };

  const user = await User.findOne(userQuery);

  if (!user) {
    return res.status(403).json({
      error: { message: "User not invited. Ask your admin to invite you." },
    });
  }

  if (user.status && user.status !== "active") {
    return res.status(403).json({
      error: { message: "Account disabled. Contact admin." },
    });
  }

  if (channel === "email") user.isEmailVerified = true;
  if (channel === "sms") user.isPhoneVerified = true;
  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user);
  const { token: refreshToken } = await issueRefreshToken({
    userId: user._id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  res.cookie(env.COOKIE_NAME, refreshToken, refreshCookieOptions());
  res.json({
    ok: true,
    accessToken,
    user: {
      id: user._id,
      role: user.role,
      orgId: user.orgId,
      email: user.email || null,
      phone: user.phone || null,
      status: user.status || "active",
    },
    org: { id: org._id, name: org.name, slug: org.slug },
  });
}

async function meController(req, res) {
  const user = await User.findById(req.user.id).select(
    "_id role orgId email phone status"
  );

  if (!user) {
    return res.status(401).json({ error: { message: "User not found" } });
  }

  res.json({
    ok: true,
    user: {
      id: user._id,
      role: user.role,
      orgId: user.orgId,
      email: user.email,
      phone: user.phone,
      status: user.status,
    },
  });
}

async function refreshController(req, res) {
  const rt = req.cookies[env.COOKIE_NAME];
  if (!rt) {
    return res
      .status(401)
      .json({ error: { message: "Missing refresh token" } });
  }

  const { userId, token: newRefresh } = await rotateRefreshToken(rt, {
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  const user = await User.findById(userId);
  if (!user) {
    return res.status(401).json({ error: { message: "User not found" } });
  }

  const accessToken = signAccessToken(user);

  res.cookie(env.COOKIE_NAME, newRefresh, refreshCookieOptions());
  res.json({ ok: true, accessToken });
}

async function logoutController(req, res) {
  res.clearCookie(env.COOKIE_NAME, { path: "/api/auth" });
  res.json({ ok: true });
}

module.exports = {
  requestOtpController,
  verifyOtpController,
  meController,
  refreshController,
  logoutController,
};