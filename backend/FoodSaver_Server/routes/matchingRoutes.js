const express = require("express");
const router = express.Router();

const { findMatchingNGOs, findMyMatches } = require("../controllers/matchingController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

router.get("/for-me", protect, authorizeRoles("ngo"), findMyMatches);

// Find matching NGOs for a donation
router.get(
    "/:donationId",
    protect,
    authorizeRoles("donor", "admin"),
    findMatchingNGOs
);

module.exports = router;