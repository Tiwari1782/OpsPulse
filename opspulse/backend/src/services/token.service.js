const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { env } = require("../config/env");
const { sha256 } = require("../utils/crypto");
const RefreshToken = require("../models/RefreshToken.model");

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      orgId: user.orgId ? String(user.orgId) : null,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
}

async function issueRefreshToken({ userId, ip, userAgent }) {
  const jti = uuidv4();

  const token = jwt.sign(
    { sub: String(userId), jti },
    env.JWT_REFRESH_SECRET,
    { expiresIn: "30d" }
  );

  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    userId,
    jti,
    tokenHash,
    expiresAt,
    ip,
    userAgent,
  });

  return { token, jti, expiresAt };
}

async function rotateRefreshToken(oldToken, { ip, userAgent }) {
  const payload = jwt.verify(oldToken, env.JWT_REFRESH_SECRET);

  const existing = await RefreshToken.findOne({ jti: payload.jti });
  if (!existing || existing.revokedAt) {
    const err = new Error("Refresh token revoked or not found");
    err.statusCode = 401;
    throw err;
  }

  if (sha256(oldToken) !== existing.tokenHash) {
    existing.revokedAt = new Date();
    await existing.save();

    const err = new Error("Refresh token mismatch");
    err.statusCode = 401;
    throw err;
  }

  existing.revokedAt = new Date();
  await existing.save();

  const { token } = await issueRefreshToken({
    userId: existing.userId,
    ip,
    userAgent,
  });

  return { userId: existing.userId, token };
}

function refreshCookieOptions() {
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/api/auth",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  };
}

module.exports = {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  refreshCookieOptions,
};