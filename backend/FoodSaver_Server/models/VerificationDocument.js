const mongoose = require("mongoose");

const verificationDocumentSchema = new mongoose.Schema({

    // Applicant
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Document information
    documentType: {
        type: String,
        enum: [
            "fssai_license",
            "business_registration",
            "ngo_registration",
            "trust_certificate",
            "society_certificate",
            "pan_card",
            "address_proof",
            "other"
        ],
        required: true
    },

    documentUrl: {
        type: String,
        required: true
    },

    originalFileName: {
        type: String,
        required: true
    },

    mimeType: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number
    },

    // Document verification
    verificationStatus: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    adminRemarks: {
        type: String,
        default: ""
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    reviewedAt: Date

}, { timestamps: true });

module.exports = mongoose.model(
    "VerificationDocument",
    verificationDocumentSchema
);