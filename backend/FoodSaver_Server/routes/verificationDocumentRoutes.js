const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const upload = require("../middleware/verificationUpload");

const {
    uploadVerificationDocument
} = require("../controllers/verificationDocumentController");

// Donor and NGO document upload
router.post(
    "/upload",
    protect,
    authorizeRoles("donor", "ngo"),
    upload.single("document"),
    uploadVerificationDocument
);

module.exports = router;