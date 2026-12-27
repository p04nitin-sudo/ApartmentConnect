const User = require("../models/User");
const Apartment = require("../models/Apartment");
const Shop = require("../models/Shop");
const Order = require("../models/Order");
const CommunityPost = require("../models/CommunityPost");
const bcrypt = require("bcryptjs");

// Get residents and shopkeepers
exports.getResidents = async (req, res) => {
  try {
    const users = await User.find({
      apartmentId: req.user.apartmentId,
      role: { $in: ["resident", "shopkeeper"] },
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Approve resident
exports.approveResident = async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        apartmentId: req.user.apartmentId,
        role: "resident",
      },
      { isApproved: true },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Resident not found",
      });
    }

    res.json({
      message: "Resident approved",
      user,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Create new admin
exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: "admin",
      apartmentId: req.user.apartmentId,
      isApproved: true,
    });

    res.status(201).json({
      message: "Admin account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Create shopkeeper
exports.createShopkeeper = async (req, res) => {
  try {
    const { name, email, password, flatNumber, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      flatNumber: flatNumber || "Shop",
      phone,
      role: "shopkeeper",
      apartmentId: req.user.apartmentId,
      isApproved: true,
    });

    res.status(201).json({
      message: "Shopkeeper account created",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Create Security Staff
exports.createSecurity = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const security = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      phone: phone || "",
      role: "security",
      apartmentId: req.user.apartmentId,
      isApproved: true,
      isActive: true,
    });

    res.status(201).json({
      message: "Security account created successfully",
      user: {
        id: security._id,
        name: security.name,
        email: security.email,
        phone: security.phone,
        role: security.role,
      },
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Get apartment details and join code
exports.getApartmentInfo = async (req, res) => {
  try {
    const apartment = await Apartment.findById(
      req.user.apartmentId
    );

    if (!apartment) {
      return res.status(404).json({
        message: "Apartment not found",
      });
    }

    res.json({
      name: apartment.name,
      address: apartment.address,
      joinCode: apartment.joinCode,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Get shops
exports.getShops = async (req, res) => {
  try {
    const shops = await Shop.find({
      apartmentId: req.user.apartmentId,
    })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.json(shops);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Create shop
exports.createShop = async (req, res) => {
  try {
    const { name, category, description, owner } = req.body;

    if (!name || !owner) {
      return res.status(400).json({
        message: "Shop name and shopkeeper are required",
      });
    }

    const user = await User.findOne({
      _id: owner,
      apartmentId: req.user.apartmentId,
      role: "shopkeeper",
      isApproved: true,
    });

    if (!user) {
      return res.status(404).json({
        message: "Approved shopkeeper not found",
      });
    }

    const shop = await Shop.create({
      name,
      category,
      description,
      owner: user._id,
      apartmentId: req.user.apartmentId,
    });

    res.status(201).json({
      message: "Shop created successfully",
      shop,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Activate or deactivate shop
exports.toggleShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({
      _id: req.params.id,
      apartmentId: req.user.apartmentId,
    });

    if (!shop) {
      return res.status(404).json({
        message: "Shop not found",
      });
    }

    shop.isActive = !shop.isActive;
    await shop.save();

    res.json({
      message: shop.isActive
        ? "Shop activated"
        : "Shop deactivated",
      shop,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Admin overview
exports.getOverview = async (req, res) => {
  try {
    const apartmentId = req.user.apartmentId;

    const [users, shops, orders, events] =
      await Promise.all([
        User.countDocuments({ apartmentId }),
        Shop.countDocuments({ apartmentId }),
        Order.countDocuments({ apartmentId }),
        CommunityPost.countDocuments({ apartmentId }),
      ]);

    res.json({
      users,
      shops,
      orders,
      events,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};