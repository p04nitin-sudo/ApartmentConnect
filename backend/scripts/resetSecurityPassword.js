require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.SECURITY_EMAIL
      ?.toLowerCase()
      .trim();

    const newPassword = process.env.SECURITY_NEW_PASSWORD;

    if (!email || !newPassword) {
      throw new Error("Security email or new password missing");
    }

    if (newPassword.length < 12) {
      throw new Error("Password must be at least 12 characters");
    }

    const user = await User.findOne({
      email,
      role: "security"
    });

    if (!user) {
      throw new Error("Security account not found");
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    console.log("Security password updated successfully!");
    console.log("Account:", user.email);

  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
})();