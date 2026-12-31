const express = require("express");
const router = express.Router();

const {
    getPendingApplications,
    approveApplication,
    rejectApplication
} = require("../controllers/adminVerificationController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// All routes require admin login
router.use(protect, authorizeRoles("admin"));

// View pending applications
router.get("/pending", getPendingApplications);

// Approve application
router.put("/:userId/approve", approveApplication);

// Reject application
router.put("/:userId/reject", rejectApplication);

module.exports = router;