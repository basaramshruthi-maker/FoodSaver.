const User = require("../models/User");

// GET MY VERIFICATION STATUS
const getVerificationStatus = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select(
                "name email role verificationStatus isVerified verificationRejectionReason verificationReviewedAt"
            );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        res.status(200).json({
            success: true,
            verification: {
                status: user.verificationStatus,
                isVerified: user.isVerified,
                rejectionReason: user.verificationRejectionReason,
                reviewedAt: user.verificationReviewedAt
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getVerificationStatus };