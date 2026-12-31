const Impact = require("../models/Impact");

// GET USER IMPACT
const getMyImpact = async (req, res) => {
    try {
        let impact = await Impact.findOne({
            user: req.user._id
        });

        if (!impact) {
            impact = await Impact.create({
                user: req.user._id
            });
        }

        res.json({
            success: true,
            impact
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getMyImpact };