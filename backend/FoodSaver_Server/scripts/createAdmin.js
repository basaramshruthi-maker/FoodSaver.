const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            if (existingAdmin.role === "admin") {
                console.log("Admin account already exists!");
            } else {
                console.log("This email already belongs to a non-admin account.");
            }

            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: "FoodSaver Admin",
            email,
            password: hashedPassword,
            phone: "9999999999",
            role: "admin",
            verificationStatus: "approved",
            isVerified: true
        });

        console.log("FoodSaver Admin Created Successfully!");
        console.log("Email:", email);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();