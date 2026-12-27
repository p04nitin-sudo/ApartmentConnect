const router = require("express").Router();

const controller = require("../controllers/emergencyController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Resident: Send SOS
router.post(
  "/sos",
  protect,
  authorizeRoles("resident"),
  controller.createSOS
);

// Resident: View own SOS history
router.get(
  "/my-alerts",
  protect,
  authorizeRoles("resident"),
  controller.getMyAlerts
);

// Admin and Security: View apartment SOS alerts
router.get(
  "/alerts",
  protect,
  authorizeRoles("admin", "security"),
  controller.getApartmentAlerts
);

// Admin and Security: Update SOS status
router.patch(
  "/alerts/:id/status",
  protect,
  authorizeRoles("admin", "security"),
  controller.updateAlertStatus
);

module.exports = router;