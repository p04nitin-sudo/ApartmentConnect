
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:4173",
  "http://localhost:5173",
  "https://apartmentconnect-frontend-6nrl.onrender.com",
  process.env.CLIENT_ORIGIN
].filter(Boolean);

// Middleware
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests without an origin (e.g. health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home route
app.get("/", (req, res) => {
  res.send("ApartmentConnect API is running");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/resident", require("./routes/residentRoutes"));
app.use("/api/community", require("./routes/communityRoutes"));
app.use("/api/emergency", require("./routes/emergencyRoutes"));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found"
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: err.message || "Server error"
  });
});

// Connect database and start server
connectDB().then(() => {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`ApartmentConnect API running on ${PORT}`);
  });
});
