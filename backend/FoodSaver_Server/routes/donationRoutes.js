const express = require("express");
const router = express.Router();

const {
    createDonation,
    getAvailableDonations
} = require("../controllers/donationController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const requireApproved = require("../middleware/approvedMiddleware");

// View available donations
router.get(
    "/available",
    protect,
    authorizeRoles("ngo", "admin"),
    getAvailableDonations
);

// Create food donation (approved donors only)
router.post(
    "/",
    protect,
    authorizeRoles("donor"),
    requireApproved,
    createDonation
);

module.exports = router;