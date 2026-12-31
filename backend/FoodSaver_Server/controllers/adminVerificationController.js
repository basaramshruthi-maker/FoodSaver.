const User = require("../models/User");

// GET PENDING VERIFICATION APPLICATIONS
const getPendingApplications = async (req, res) => {
    try {
        const applications = await User.find({
            role: { $in: ["donor", "ngo"] },
            verificationStatus: {
                $in: ["pending", "under_review", "resubmission_required"]
            }
        }).select("-password");

        res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// APPROVE APPLICATION
const approveApplication = async (req, res) => {
    try {
        const user = await User.findOneAndUpdate(
            {
                _id: req.params.userId,
                role: { $in: ["donor", "ngo"] }
            },
            {
                verificationStatus: "approved",
                isVerified: true,
                verificationReviewedBy: req.user._id,
                verificationReviewedAt: new Date(),
                verificationRejectionReason: ""
            },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Application approved successfully!",
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// REJECT APPLICATION
const rejectApplication = async (req, res) => {
    try {
        const { reason } = req.body;

        if (!reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rejection reason"
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: req.params.userId,
                role: { $in: ["donor", "ngo"] }
            },
            {
                verificationStatus: "rejected",
                isVerified: false,
                verificationRejectionReason: reason.trim(),
                verificationReviewedBy: req.user._id,
                verificationReviewedAt: new Date()
            },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Application rejected.",
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    getPendingApplications,
    approveApplication,
    rejectApplication
};