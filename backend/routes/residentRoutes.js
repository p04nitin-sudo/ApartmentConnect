
const r = require("express").Router();

const c = require("../controllers/residentController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Only logged-in residents can access these routes
r.use(protect, authorizeRoles("resident"));

// Dashboard information: Resident name and Apartment Admin name
r.get("/dashboard-info", c.getDashboardInfo);

// Apartment shops
r.get("/shops", c.getShops);

// Shop products
r.get("/products/:shopId", c.getProducts);

// Community events and announcements
r.get("/community", c.getCommunity);

// Event RSVP
r.put("/events/:id/rsvp", c.rsvp);

// Notifications
r.get("/notifications", c.getNotifications);

// Mark notification as read
r.put("/notifications/:id/read", c.readNotification);

module.exports = r;
