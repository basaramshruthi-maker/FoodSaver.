const requireApproved = (req, res, next) => {
    try {
        // Check whether user is logged in
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Please login first."
            });
        }

        // Admin does not require verification approval
        if (req.user.role === "admin") {
            return next();
        }

        // Check verification status
        if (req.user.verificationStatus !== "approved" ||
            req.user.isVerified !== true) {

            return res.status(403).json({
                success: false,
                message: "Your account is not verified yet.",
                verificationStatus: req.user.verificationStatus
            });
        }

        next();

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = requireApproved;