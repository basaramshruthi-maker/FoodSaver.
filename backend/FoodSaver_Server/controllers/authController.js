const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// USER REGISTRATION
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            role,
            address,
            businessDetails,
            fssaiDetails,
            ngoDetails,
            location,
            foodPreferences,
            capacityMeals,
            maxPickupDistanceKm
        } = req.body;

        // Required fields
        if (!name || !email || !password || !phone || !role) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Only donor and NGO registration allowed
        if (!["donor", "ngo"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role. Only donor and NGO registration is allowed."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            role,
            address,

            // Verification details
            businessDetails: role === "donor" ? businessDetails : undefined,
            fssaiDetails: role === "donor" ? fssaiDetails : undefined,
            ngoDetails: role === "ngo" ? ngoDetails : undefined,

            // NGO matching details
            location,
            foodPreferences: role === "ngo" ? foodPreferences : [],
            capacityMeals: role === "ngo" ? capacityMeals : undefined,
            maxPickupDistanceKm: role === "ngo" ? maxPickupDistanceKm : undefined,

            // Never allow self-approval
            verificationStatus: "pending",
            isVerified: false
        });

        res.status(201).json({
            success: true,
            message: "Registration successful! Your account is pending admin verification.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                verificationStatus: user.verificationStatus,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// USER LOGIN
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                verificationStatus: user.verificationStatus,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    registerUser,
    loginUser
};