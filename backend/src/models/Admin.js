const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    accountKey: {
      type: String,
      default: "primary",
      unique: true,
      immutable: true,
      select: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    sessionVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
