
const User = require("../models/User");
const Apartment = require("../models/Apartment");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const tokenFor = (u) =>
  jwt.sign(
    {
      id: u._id,
      role: u.role,
      apartmentId: u.apartmentId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );

// REGISTER RESIDENT
exports.register = async (req, res) => {
  try {
    let {
      name,
      email,
      password,
      joinCode,
      flatNumber,
      phone,
    } = req.body;

    if (!name || !email || !password || !joinCode || !flatNumber) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const apartment = await Apartment.findOne({
      joinCode: String(joinCode).trim().toUpperCase(),
    });

    if (!apartment) {
      return res.status(400).json({
        message: "Invalid Apartment Join Code",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const u = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      apartmentId: apartment._id,
      flatNumber,
      phone,
      role: "resident",
      isApproved: false,
    });

    res.status(201).json({
      message: "Registration successful. Wait for admin approval.",
      user: {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        isApproved: u.isApproved,
      },
    });
  } catch (e) {
    res.status(500).json({
      message: e.message,
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = req.body.password || "";

    const u = await User.findOne({
      email,
      isActive: true,
    });

    if (!u || !(await bcrypt.compare(password, u.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (u.role !== "admin" && !u.isApproved) {
      return res.status(403).json({
        message: "Your account is waiting for admin approval",
      });
    }

    const token = tokenFor(u);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        apartmentId: u.apartmentId,
        flatNumber: u.flatNumber,
      },
    });
  } catch (e) {
    res.status(500).json({
      message: "Login failed",
    });
  }
};

// CURRENT USER
exports.me = async (req, res) => {
  res.json({
    user: req.user,
  });
};
