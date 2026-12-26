
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Apartment = require("../models/Apartment");
const User = require("../models/User");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    let apartment = await Apartment.findOne({
      name: process.env.APARTMENT_NAME || "ApartmentConnect Demo Apartment"
    });

    if (!apartment) {
      apartment = await Apartment.create({
        name: process.env.APARTMENT_NAME || "ApartmentConnect Demo Apartment",
        address: process.env.APARTMENT_ADDRESS || "Add apartment address"
      });
    }

    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;
    const hashedPassword = await bcrypt.hash(password, 10);

    let user = await User.findOne({ email });

    if (user) {
      user.name = process.env.ADMIN_NAME || "Apartment Admin";
      user.password = hashedPassword;
      user.role = "admin";
      user.apartmentId = apartment._id;
      user.isApproved = true;
      user.isActive = true;

      await user.save();

      console.log("Admin updated:", email);
    } else {
      await User.create({
        name: process.env.ADMIN_NAME || "Apartment Admin",
        email,
        password: hashedPassword,
        role: "admin",
        apartmentId: apartment._id,
        isApproved: true,
        isActive: true
      });

      console.log("Admin created:", email);
    }

    console.log("Apartment ID:", apartment._id.toString());
    console.log("Admin password reset successfully.");

    await mongoose.disconnect();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
