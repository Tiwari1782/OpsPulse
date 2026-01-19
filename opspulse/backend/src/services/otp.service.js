const crypto = require("crypto");
const Otp = require("../models/Otp.model");

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function generateOtp() {
  // 6-digit OTP
  return String(Math.floor(100000 + Math.random() * 900000));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function normalizePhone(phone) {
  return String(phone || "").trim();
}

async function requestOtp({ orgId, channel, identifier, purpose = "login" }) {
  if (!orgId) {
    const err = new Error("orgId required");
    err.statusCode = 400;
    throw err;
  }

  const normalized =
    channel === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);

  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

  await Otp.create({
    orgId,
    purpose,
    channel,
    identifier: normalized,
    otpHash,
    expiresAt,
  });

  // DEV send (you already do something like this)
  if (channel === "email") {
    console.log(`📧 DEV OTP email to ${normalized}: ${otp}`);
  } else {
    console.log(`📱 DEV OTP sms to ${normalized}: ${otp}`);
  }

  return { expiresAt };
}

async function verifyOtp({ orgId, channel, identifier, otp, purpose = "login" }) {
  if (!orgId) {
    const err = new Error("orgId required");
    err.statusCode = 400;
    throw err;
  }

  const normalized =
    channel === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);

  const doc = await Otp.findOne({
    orgId,
    purpose,
    channel,
    identifier: normalized,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!doc) {
    const err = new Error("OTP not found or expired");
    err.statusCode = 400;
    throw err;
  }

  doc.attempts += 1;

  const incomingHash = hashOtp(otp);
  if (incomingHash !== doc.otpHash) {
    await doc.save();
    const err = new Error("Invalid OTP");
    err.statusCode = 400;
    throw err;
  }

  doc.consumedAt = new Date();
  await doc.save();

  return { ok: true };
}

module.exports = {
  requestOtp,
  verifyOtp,
};