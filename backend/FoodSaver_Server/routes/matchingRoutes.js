const express = require("express");
const router = express.Router();

const { findMatchingNGOs } = require("../controllers/matchingController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Find matching NGOs for a donation
router.get(
    "/:donationId",
    protect,
    authorizeRoles("donor", "admin"),
    findMatchingNGOs
);

module.exports = router;