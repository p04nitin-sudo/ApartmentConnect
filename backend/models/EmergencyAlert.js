const mongoose = require("mongoose");

const emergencyAlertSchema = new mongoose.Schema(
  {
    apartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Apartment",
      required: true,
      index: true
    },

    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    type: {
      type: String,
      enum: ["Medical", "Security", "Fire", "Other"],
      required: true
    },

    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    location: {
      latitude: Number,
      longitude: Number,
      accuracy: Number
    },

    status: {
      type: String,
      enum: ["Active", "Acknowledged", "Resolved", "Cancelled"],
      default: "Active",
      index: true
    },

    acknowledgedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    acknowledgedAt: Date,

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    resolvedAt: Date
  },
  {
    timestamps: true
  }
);

emergencyAlertSchema.index({
  apartmentId: 1,
  createdAt: -1
});

module.exports = mongoose.model(
  "EmergencyAlert",
  emergencyAlertSchema
);