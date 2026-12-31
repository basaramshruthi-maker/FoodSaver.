const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
    donor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    foodName: {
        type: String,
        required: true
    },
    foodType: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    quantityUnit: {
        type: String,
        default: "meals"
    },
    preparationTime: {
        type: Date,
        required: true
    },
    expiryTime: {
        type: Date,
        required: true
    },
    storageConditions: {
        type: String,
        required: true
    },
    pickupAddress: {
        type: String,
        required: true
    },
    location: {
        latitude: Number,
        longitude: Number
    },
    status: {
        type: String,
        enum: ["available", "reserved", "collected", "expired", "cancelled"],
        default: "available"
    },
    acceptedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model("Donation", donationSchema);