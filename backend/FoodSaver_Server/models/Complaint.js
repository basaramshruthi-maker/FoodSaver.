const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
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
    reason: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    photos: [{
        type: String
    }],
    status: {
        type: String,
        enum: ["pending", "reviewed", "resolved", "rejected"],
        default: "pending"
    },
    adminRemarks: {
        type: String
    }
}, { timestamps: true });

module.exports = mongoose.model("Complaint", complaintSchema);