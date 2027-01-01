const express = require("express");
const router = express.Router();

const { getMyImpact, getPlatformImpact, getMonitoring } = require("../controllers/impactController");
const { protect } = require("../middleware/authMiddleware");

router.get("/my-impact", protect, getMyImpact);

const authorizeRoles = require("../middleware/roleMiddleware");
router.get("/platform", protect, getPlatformImpact);
router.get("/monitor", protect, authorizeRoles("admin"), getMonitoring);

module.exports = router;