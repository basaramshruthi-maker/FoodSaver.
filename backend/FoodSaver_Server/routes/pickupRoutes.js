
const express = require("express");
const router = express.Router();

const {
    acceptDonation,
    initiatePickup,
    verifyPickupOTP,
    getMyPickups,
    getDonorPickups
} = require("../controllers/pickupController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const requireApproved = require("../middleware/approvedMiddleware");

// GET NGO'S ACCEPTED DONATIONS
router.get(
    "/my-pickups",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    getMyPickups
);

// GET DONOR'S PICKUPS AND OTP
router.get(
    "/donor-pickups",
    protect,
    authorizeRoles("donor"),
    getDonorPickups
);

// ACCEPT DONATION
router.post(
    "/:donationId/accept",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    acceptDonation
);

// INITIATE PICKUP
router.post(
    "/:pickupId/initiate",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    initiatePickup
);

// VERIFY DONOR OTP
router.post(
    "/:pickupId/verify",
    protect,
    authorizeRoles("ngo"),
    requireApproved,
    verifyPickupOTP
);

module.exports = router;
