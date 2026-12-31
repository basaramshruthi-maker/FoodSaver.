const express = require("express");
const router = express.Router();

const {
    acceptDonation,
    initiatePickup,
    verifyPickupOTP
} = require("../controllers/pickupController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const requireApproved = require("../middleware/approvedMiddleware");

// Accept donation (approved NGOs only)
router.post(
    "/:donationId/accept",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    acceptDonation
);

// Initiate pickup (approved NGOs only)
router.post(
    "/:pickupId/initiate",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    initiatePickup
);

// Verify OTP (approved NGOs only)
router.post(
    "/:pickupId/verify",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    verifyPickupOTP
);

module.exports = router;