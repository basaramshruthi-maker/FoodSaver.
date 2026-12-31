const mongoose = require("mongoose");

const impactSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    totalDonations: {
        type: Number,
        default: 0
    },
    totalMealsProvided: {
        type: Number,
        default: 0
    },
    totalFoodSavedKg: {
        type: Number,
        default: 0
    },
    badges: [{
        type: String
    }],
    certificates: [{
        type: String
    }]
}, { timestamps: true });

module.exports = mongoose.model("Impact", impactSchema);