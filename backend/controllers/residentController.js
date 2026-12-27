
const User = require("../models/User");
const Shop = require("../models/Shop");
const Product = require("../models/Product");
const CommunityPost = require("../models/CommunityPost");
const Notification = require("../models/Notification");

exports.getDashboardInfo = async (req, res) => {
  const admin = await User.findOne({
    apartmentId: req.user.apartmentId,
    role: "admin",
    isActive: true
  }).select("name");

  res.json({
    residentName: req.user.name,
    adminName: admin ? admin.name : ""
  });
};

exports.getShops = async (req, res) => {
  res.json(
    await Shop.find({
      apartmentId: req.user.apartmentId,
      isActive: true
    }).populate("owner", "name")
  );
};

exports.getProducts = async (req, res) => {
  const shop = await Shop.findOne({
    _id: req.params.shopId,
    apartmentId: req.user.apartmentId,
    isActive: true
  });

  if (!shop) {
    return res.status(404).json({ message: "Shop not found" });
  }

  res.json(
    await Product.find({
      shop: shop._id,
      apartmentId: req.user.apartmentId,
      isActive: true,
      stock: { $gt: 0 }
    })
  );
};

exports.getCommunity = async (req, res) => {
  res.json(
    await CommunityPost.find({
      apartmentId: req.user.apartmentId,
      isPublished: true
    }).sort({ eventDate: 1, createdAt: -1 })
  );
};

exports.rsvp = async (req, res) => {
  const { response } = req.body;

  if (!["Going", "Not Going"].includes(response)) {
    return res.status(400).json({
      message: "Choose Going or Not Going"
    });
  }

  const post = await CommunityPost.findOne({
    _id: req.params.id,
    apartmentId: req.user.apartmentId,
    type: "event"
  });

  if (!post) {
    return res.status(404).json({
      message: "Event not found"
    });
  }

  const old = post.rsvps.find(
    r => String(r.user) === String(req.user._id)
  );

  if (old) {
    old.response = response;
  } else {
    post.rsvps.push({
      user: req.user._id,
      response
    });
  }

  await post.save();

  res.json({
    message: "RSVP saved",
    post
  });
};

exports.getNotifications = async (req, res) => {
  res.json(
    await Notification.find({
      user: req.user._id
    }).sort({ createdAt: -1 }).limit(50)
  );
};

exports.readNotification = async (req, res) => {
  const n = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      user: req.user._id
    },
    { read: true },
    { new: true }
  );

  if (!n) {
    return res.status(404).json({
      message: "Notification not found"
    });
  }

  res.json(n);
};
