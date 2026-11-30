
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } =
      process.env;

    if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_NAME) {
      throw new Error("Required environment variables are missing.");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must be at least 8 characters.");
    }

    await mongoose.connect(MONGO_URI);

    console.log("MongoDB Connected Successfully");

    const email = ADMIN_EMAIL.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      existingAdmin.name = ADMIN_NAME;
      existingAdmin.password = hashedPassword;
      existingAdmin.role = "admin";
      existingAdmin.status = "active";

      await existingAdmin.save();

      console.log("Existing account updated as Admin.");
    } else {
      await User.create({
        name: ADMIN_NAME,
        email,
        password: hashedPassword,
        role: "admin",
        status: "active",
      });

      console.log("Admin Account Created Successfully!");
    }

    console.log("Admin Email:", email);

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error("Admin Creation Error:", error.message);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
};

createAdmin();
