const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// All routes below require admin login
router.use(protect, authorizeRoles("admin"));

// Admin dashboard overview
router.get("/overview", adminController.getOverview);

// Apartment information and resident join code
router.get("/apartment", adminController.getApartmentInfo);

// Create another admin
router.post("/create-admin", adminController.createAdmin);

// Resident management
router.get("/residents", adminController.getResidents);
router.put("/residents/:id/approve", adminController.approveResident);

// Shopkeeper management
router.post("/shopkeepers", adminController.createShopkeeper);

// Security staff management
router.post("/security", adminController.createSecurity);

// Shop management
router.get("/shops", adminController.getShops);
router.post("/shops", adminController.createShop);
router.patch("/shops/:id/toggle", adminController.toggleShop);

module.exports = router;