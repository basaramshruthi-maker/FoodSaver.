const express = require("express");
const router = express.Router();

const { getMyImpact } = require("../controllers/impactController");
const { protect } = require("../middleware/authMiddleware");

router.get("/my-impact", protect, getMyImpact);

module.exports = router;