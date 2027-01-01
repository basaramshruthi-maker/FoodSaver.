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

const Donation = require("../models/Donation");
const Pickup = require("../models/Pickup");
const User = require("../models/User");

// Live platform totals; only collected donations count as impact
const getPlatformImpact = async (req, res) => {
    try {
        const [totalDonations, completed, successfulPickups, donors, ngos] = await Promise.all([
            Donation.countDocuments(),
            Donation.find({ status: "collected" }).select("quantity quantityUnit"),
            Pickup.countDocuments({ status: "collected", verified: true }),
            User.countDocuments({ role: "donor" }),
            User.countDocuments({ role: "ngo" })
        ]);
        const mealsShared = completed.filter(d => d.quantityUnit === "meals").reduce((t, d) => t + d.quantity, 0);
        res.json({ success: true, stats: { totalDonations, completedDonations: completed.length,
            mealsShared, donors, ngos, successfulPickups } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getMonitoring = async (req, res) => {
    try {
        const donations = await Donation.find().sort({ createdAt: -1 }).limit(20).populate("donor", "name");
        const pickups = await Pickup.find().select("-otp").sort({ createdAt: -1 }).limit(20)
            .populate("donation", "foodName").populate("ngo", "name");
        res.json({ success: true, donations, pickups });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getMyImpact, getPlatformImpact, getMonitoring };