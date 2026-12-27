
const EmergencyAlert = require("../models/EmergencyAlert");
const Notification = require("../models/Notification");
const User = require("../models/User");

const allowedTypes = ["Medical", "Security", "Fire", "Other"];

// 1. Resident sends SOS
exports.createSOS = async (req, res) => {
  try {
    const { type, message, location } = req.body;

    // Emergency type validation
    if (
      typeof type !== "string" ||
      !allowedTypes.includes(type)
    ) {
      return res.status(400).json({
        message: "Please select a valid emergency type"
      });
    }

    // Emergency details validation
    if (typeof message !== "string") {
      return res.status(400).json({
        message: "Please enter emergency details"
      });
    }

    const cleanMessage = message.trim();

    if (cleanMessage.length < 5) {
      return res.status(400).json({
        message: "Emergency details must contain at least 5 characters"
      });
    }

    if (cleanMessage.length > 500) {
      return res.status(400).json({
        message: "Emergency details must be under 500 characters"
      });
    }

    // Validate optional location
    const cleanLocation = {};

    if (location) {
      const latitude = Number(location.latitude);
      const longitude = Number(location.longitude);

      const accuracy =
        location.accuracy == null
          ? undefined
          : Number(location.accuracy);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return res.status(400).json({
          message: "Invalid location coordinates"
        });
      }

      cleanLocation.latitude = latitude;
      cleanLocation.longitude = longitude;

      if (
        Number.isFinite(accuracy) &&
        accuracy >= 0
      ) {
        cleanLocation.accuracy = accuracy;
      }
    }

    // Save emergency alert
    const alert = await EmergencyAlert.create({
      apartmentId: req.user.apartmentId,
      resident: req.user._id,
      type,
      message: cleanMessage,
      location: cleanLocation
    });

    // Find Admin and Security of same apartment
    const recipients = await User.find({
      apartmentId: req.user.apartmentId,
      role: {
        $in: ["admin", "security"]
      },
      isActive: true,
      isApproved: true
    }).select("_id");

    // Create notifications
    if (recipients.length > 0) {
      const flat = req.user.flatNumber
        ? ` - Flat ${req.user.flatNumber}`
        : "";

      await Notification.insertMany(
        recipients.map((user) => ({
          user: user._id,
          apartmentId: req.user.apartmentId,
          title: `Emergency SOS: ${type}`,
          message: `${req.user.name}${flat} has sent an emergency alert.`,
          type: "emergency"
        }))
      );
    }

    return res.status(201).json({
      message: "Emergency SOS sent successfully",
      alert,
      notifiedUsers: recipients.length
    });

  } catch (error) {
    console.error("Create SOS Error:", error);

    return res.status(500).json({
      message: "Could not send SOS. Please try again."
    });
  }
};


// 2. Resident views own alerts
exports.getMyAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({
      apartmentId: req.user.apartmentId,
      resident: req.user._id
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate("acknowledgedBy resolvedBy", "name role");

    return res.json(alerts);

  } catch (error) {
    console.error("Get My Alerts Error:", error);

    return res.status(500).json({
      message: "Could not fetch your alerts"
    });
  }
};


// 3. Admin and Security view apartment alerts
exports.getApartmentAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({
      apartmentId: req.user.apartmentId
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate(
        "resident",
        "name email phone flatNumber"
      )
      .populate(
        "acknowledgedBy resolvedBy",
        "name role"
      );

    return res.json(alerts);

  } catch (error) {
    console.error("Get Apartment Alerts Error:", error);

    return res.status(500).json({
      message: "Could not fetch emergency alerts"
    });
  }
};


// 4. Admin or Security updates alert status
exports.updateAlertStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (
      !["Acknowledged", "Resolved"].includes(status)
    ) {
      return res.status(400).json({
        message: "Choose Acknowledged or Resolved"
      });
    }

    const alert = await EmergencyAlert.findOne({
      _id: req.params.id,
      apartmentId: req.user.apartmentId
    });

    if (!alert) {
      return res.status(404).json({
        message: "Emergency alert not found"
      });
    }

    if (alert.status === "Cancelled") {
      return res.status(409).json({
        message: "This alert was cancelled"
      });
    }

    if (alert.status === "Resolved") {
      return res.status(409).json({
        message: "This alert is already resolved"
      });
    }

    if (status === "Acknowledged") {
      alert.status = "Acknowledged";
      alert.acknowledgedBy = req.user._id;
      alert.acknowledgedAt = new Date();
    }

    if (status === "Resolved") {
      alert.status = "Resolved";
      alert.resolvedBy = req.user._id;
      alert.resolvedAt = new Date();

      if (!alert.acknowledgedAt) {
        alert.acknowledgedBy = req.user._id;
        alert.acknowledgedAt = new Date();
      }
    }

    await alert.save();

    await Notification.create({
      user: alert.resident,
      apartmentId: alert.apartmentId,
      title: `SOS ${status}`,
      message: `Your ${alert.type} emergency alert is now ${status.toLowerCase()}.`,
      type: "emergency_update"
    });

    await alert.populate(
      "resident",
      "name email phone flatNumber"
    );

    await alert.populate(
      "acknowledgedBy resolvedBy",
      "name role"
    );

    return res.json({
      message: `Emergency marked ${status}`,
      alert
    });

  } catch (error) {
    console.error("Update Alert Status Error:", error);

    return res.status(500).json({
      message: "Could not update emergency status"
    });
  }
};
