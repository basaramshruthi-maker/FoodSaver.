const mongoose = require("mongoose");

const pickupSchema = new mongoose.Schema({
    donation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Donation",
        required: true
    },
    ngo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["accepted", "pickup_initiated", "collected", "cancelled", "released"],
        default: "accepted"
    },
    acceptedAt: {
        type: Date,
        default: Date.now
    },
    pickupDeadline: {
        type: Date,
        required: true
    },
    otp: {
        type: String
    },
    verified: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model("Pickup", pickupSchema);