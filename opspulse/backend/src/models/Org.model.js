const mongoose = require("mongoose");

const orgSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },

    // billing flags (we'll wire Razorpay later)
    plan: { type: String, enum: ["free", "starter", "pro"], default: "free" },
    subscriptionStatus: { type: String, enum: ["inactive", "active"], default: "inactive" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Org", orgSchema);