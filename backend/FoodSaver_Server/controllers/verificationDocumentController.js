const VerificationDocument = require("../models/VerificationDocument");
const fs = require("fs");
const path = require("path");

// UPLOAD VERIFICATION DOCUMENT
const uploadVerificationDocument = async (req, res) => {
    try {
        const { documentType } = req.body;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a document"
            });
        }

        if (!documentType) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: "Please select a document type"
            });
        }

        const donorDocuments = [
            "fssai_license",
            "business_registration",
            "pan_card",
            "address_proof",
            "other"
        ];

        const ngoDocuments = [
            "ngo_registration",
            "trust_certificate",
            "society_certificate",
            "pan_card",
            "address_proof",
            "other"
        ];

        const allowedDocuments =
            req.user.role === "donor"
                ? donorDocuments
                : ngoDocuments;

        if (!allowedDocuments.includes(documentType)) {
            fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: "Invalid document type for your account"
            });
        }

        const document = await VerificationDocument.create({
            user: req.user._id,
            documentType,
            documentUrl: path
                .relative(path.join(__dirname, "../"), req.file.path)
                .replace(/\\/g, "/"),
            originalFileName: path.basename(req.file.originalname),
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
            verificationStatus: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Verification document uploaded successfully",
            document: {
                id: document._id,
                documentType: document.documentType,
                verificationStatus: document.verificationStatus
            }
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    uploadVerificationDocument
};