const express = require("express");
const router = express.Router();

const {
    getVerificationStatus
} = require("../controllers/verificationController");

const { protect } = require("../middleware/authMiddleware");

// Check logged-in user's verification status
router.get("/status", protect, getVerificationStatus);

module.exports = router;