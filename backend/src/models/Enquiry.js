const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    whatsappPhone: {
      type: String,
      required: true,
      trim: true,
    },
    ageGroup: {
      type: String,
      required: true,
    },
    programInterest: {
      type: String,
      required: true,
    },
    learningMode: {
      type: String,
      required: true,
    },
    goals: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "contacted", "follow-up", "converted", "archived"],
      default: "new",
    },
    followUpAt: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports =
  mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema);
