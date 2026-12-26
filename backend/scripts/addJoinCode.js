
require("dotenv").config();

const mongoose = require("mongoose");
const crypto = require("crypto");
const Apartment = require("../models/Apartment");

async function generateJoinCode() {
  return "APT" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const apartments = await Apartment.find({
      $or: [
        { joinCode: { $exists: false } },
        { joinCode: null },
        { joinCode: "" },
      ],
    });

    for (const apartment of apartments) {
      let code;
      let exists = true;

      while (exists) {
        code = await generateJoinCode();
        exists = await Apartment.exists({ joinCode: code });
      }

      apartment.joinCode = code;
      await apartment.save();

      console.log("Apartment:", apartment.name);
      console.log("Join Code:", code);
    }

    console.log("Join Code generation completed.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

main();
