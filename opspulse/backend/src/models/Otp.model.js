const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    orgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Org",
      required: true,
      index: true,
    },

    purpose: { type: String, enum: ["login"], required: true, index: true },

    channel: {
      type: String,
      enum: ["email", "sms"],
      required: true,
      index: true,
    },
    identifier: { type: String, required: true, index: true },

    otpHash: { type: String, required: true },

    attempts: { type: Number, default: 0 },
    consumedAt: { type: Date, default: null },

    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

// NOTE: if you ALSO have otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
// remove either that OR `index: true` above to avoid duplicate index warnings.

module.exports = mongoose.model("Otp", otpSchema);
