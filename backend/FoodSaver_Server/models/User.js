const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    // BASIC USER DETAILS
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["donor", "ngo", "admin"],
        required: true
    },

    address: String,

    // LOCATION
    location: {
        latitude: Number,
        longitude: Number
    },

    // NGO MATCHING DETAILS
    foodPreferences: [{
        type: String
    }],

    maxPickupDistanceKm: {
        type: Number,
        default: 20
    },

    capacityMeals: {
        type: Number,
        default: 100
    },

    // VERIFICATION STATUS
    verificationStatus: {
        type: String,
        enum: [
            "pending",
            "under_review",
            "approved",
            "rejected",
            "resubmission_required"
        ],
        default: function () {
            return this.role === "admin" ? "approved" : "pending";
        }
    },

    isVerified: {
        type: Boolean,
        default: function () {
            return this.role === "admin";
        }
    },

    // FOOD DONOR BUSINESS DETAILS
    businessDetails: {
        businessName: String,
        businessType: String,
        businessAddress: String,
        registrationNumber: String,
        contactPerson: String
    },

    // FSSAI DETAILS
    fssaiDetails: {
        applicable: {
            type: Boolean,
            default: false
        },
        licenseNumber: String,
        licenseExpiryDate: Date
    },

    // NGO REGISTRATION DETAILS
    ngoDetails: {
        organizationName: String,
        registrationNumber: String,
        registrationType: String,
        registeredAddress: String,
        contactPerson: String,
        operatingAreas: [String]
    },

    // ADMIN VERIFICATION DETAILS
    verificationReviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    verificationReviewedAt: Date,

    verificationRejectionReason: String

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);