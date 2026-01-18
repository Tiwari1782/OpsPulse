const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    purpose: { type: String, enum: ["login"], required: true },
    channel: { type: String, enum: ["email", "sms"], required: true },
    identifier: { type: String, required: true, index: true }, // email or phone

    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },

    attempts: { type: Number, default: 0 },
    consumedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index => automatically deletes expired OTP docs
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Otp", otpSchema);