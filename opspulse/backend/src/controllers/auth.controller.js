const User = require("../models/User.model");
const { requestOtp, verifyOtp } = require("../services/otp.service");
const {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  refreshCookieOptions,
} = require("../services/token.service");
const { env } = require("../config/env");

async function requestOtpController(req, res) {
  //   console.log("request-otp body =>", req.body);

  const body = req.body || {};
  const { channel, identifier } = body;

  if (!["email", "sms"].includes(channel)) {
    return res.status(400).json({ error: { message: "Invalid channel" } });
  }
  if (!identifier) {
    return res.status(400).json({ error: { message: "Identifier required" } });
  }

  const result = await requestOtp({ channel, identifier, purpose: "login" });
  res.json({ ok: true, expiresAt: result.expiresAt });
}

async function verifyOtpController(req, res) {
  const body = req.body || {};
  const { channel, identifier, otp } = body;

  if (!["email", "sms"].includes(channel)) {
    return res.status(400).json({ error: { message: "Invalid channel" } });
  }
  if (!identifier || !otp) {
    return res
      .status(400)
      .json({ error: { message: "identifier and otp required" } });
  }

  await verifyOtp({ channel, identifier, otp, purpose: "login" });

  const userQuery =
    channel === "email"
      ? { email: identifier.toLowerCase() }
      : { phone: identifier };

  let user = await User.findOne(userQuery);

  if (!user) {
    user = await User.create({
      ...userQuery,
      role: "user",
      ...(channel === "email"
        ? { isEmailVerified: true }
        : { isPhoneVerified: true }),
    });
  } else {
    if (channel === "email") user.isEmailVerified = true;
    if (channel === "sms") user.isPhoneVerified = true;
    user.lastLoginAt = new Date();
    await user.save();
  }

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
      email: user.email,
      phone: user.phone,
    },
  });
}

// add this function anywhere:
async function meController(req, res) {
  res.json({ ok: true, user: req.user });
}

// and export it:
module.exports = {
  requestOtpController,
  verifyOtpController,
  refreshController,
  logoutController,
  meController,
};

async function refreshController(req, res) {
  const rt = req.cookies[env.COOKIE_NAME];
  if (!rt)
    return res
      .status(401)
      .json({ error: { message: "Missing refresh token" } });

  const { userId, token: newRefresh } = await rotateRefreshToken(rt, {
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  const user = await User.findById(userId);
  if (!user)
    return res.status(401).json({ error: { message: "User not found" } });

  const accessToken = signAccessToken(user);

  res.cookie(env.COOKIE_NAME, newRefresh, refreshCookieOptions());
  res.json({ ok: true, accessToken });
}

async function logoutController(req, res) {
  res.clearCookie(env.COOKIE_NAME, { path: "/api/auth" });
  res.json({ ok: true });
}

