const axios = require("axios");
const Otp = require("../models/Otp.model");
const { env } = require("../config/env");
const { randomNumericOtp, sha256 } = require("../utils/crypto");

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

function normalizePhone(phone) {
  // Expect E.164 like +9198xxxxxxx later; for now keep digits/+ and trim
  return String(phone || "").trim();
}

async function sendOtpEmailDev(email, otp) {
  console.log(`📧 DEV OTP email to ${email}: ${otp}`);
}

async function sendOtpSmsMsg91(phone, otp) {
  // MSG91 has multiple APIs; this is a common flow using "flow" (template) API.
  // You MUST configure DLT template in production.
  if (!env.MSG91_AUTH_KEY || !env.MSG91_DLT_TEMPLATE_ID) {
    console.log(`📱 DEV OTP sms to ${phone}: ${otp} (MSG91 keys missing)`);
    return;
  }

  const url = "https://control.msg91.com/api/v5/flow/";
  await axios.post(
    url,
    {
      template_id: env.MSG91_DLT_TEMPLATE_ID,
      sender: env.MSG91_SENDER_ID,
      short_url: 0,
      recipients: [{ mobiles: phone.replace("+", ""), otp }],
    },
    {
      headers: {
        authkey: env.MSG91_AUTH_KEY,
        "Content-Type": "application/json",
      },
      timeout: 10000,
    },
  );
}

async function requestOtp({ channel, identifier, purpose = "login" }) {
  const otp = randomNumericOtp(6);
  const otpHash = sha256(otp);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const normalized =
    channel === "email"
      ? normalizeEmail(identifier)
      : normalizePhone(identifier);

  await Otp.create({
    purpose,
    channel,
    identifier: normalized,
    otpHash,
    expiresAt,
  });

  if (channel === "email") await sendOtpEmailDev(normalized, otp);
  if (channel === "sms") await sendOtpSmsMsg91(normalized, otp);

  return { expiresAt };
}

async function verifyOtp({ channel, identifier, otp, purpose = "login" }) {
  const normalized =
    channel === "email" ? normalizeEmail(identifier) : normalizePhone(identifier);

  console.log("verifyOtp input =>", { channel, identifier, normalized, purpose });

  const doc = await Otp.findOne({
    purpose,
    channel,
    identifier: normalized,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  console.log("verifyOtp found =>", doc ? { id: doc._id, createdAt: doc.createdAt, expiresAt: doc.expiresAt, attempts: doc.attempts, consumedAt: doc.consumedAt } : null);

  if (!doc) {
    const err = new Error("OTP not found or expired");
    err.statusCode = 400;
    throw err;
  }

  if (doc.attempts >= 5) {
    const err = new Error("Too many attempts. Request a new OTP.");
    err.statusCode = 429;
    throw err;
  }

  doc.attempts += 1;

  if (sha256(String(otp)) !== doc.otpHash) {
    await doc.save();
    const err = new Error("Invalid OTP");
    err.statusCode = 400;
    throw err;
  }

  doc.consumedAt = new Date();
  await doc.save();

  return { identifier: normalized };
}

module.exports = { requestOtp, verifyOtp };
