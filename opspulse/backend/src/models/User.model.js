const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: "Org", index: true },
    role: { type: String, enum: ["user", "admin"], default: "user", index: true },

    email: { type: String, trim: true, lowercase: true, index: true },
    phone: { type: String, trim: true, index: true },

    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },

    status: { type: String, enum: ["active", "disabled"], default: "active" },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// prevent duplicates within org (allow nulls)
userSchema.index({ orgId: 1, email: 1 }, { unique: true, sparse: true });
userSchema.index({ orgId: 1, phone: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("User", userSchema);