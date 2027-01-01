const express = require("express");
const router = express.Router();
const multer = require("multer");

const {
    createComplaint,
    getComplaints,
    getMyComplaints,
    updateComplaint
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const upload = multer({
    dest: "uploads/complaints/"
});

// NGO submits a complaint with up to 5 photos
router.post(
    "/",
    protect,
    authorizeRoles("ngo"),
    upload.array("photos", 5),
    createComplaint
);

// Admin views all complaints
router.get(
    "/",
    protect,
    authorizeRoles("admin"),
    getComplaints
);

router.get("/mine", protect, authorizeRoles("ngo"), getMyComplaints);
router.patch("/:id", protect, authorizeRoles("admin"), updateComplaint);

module.exports = router;