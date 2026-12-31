const User = require("../models/User");
const Donation = require("../models/Donation");
const calculateDistance = require("../utils/distanceCalculator");

const findMatchingNGOs = async (req, res) => {
    try {
        const donation = await Donation.findById(req.params.donationId);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        if (donation.status !== "available") {
            return res.status(400).json({
                success: false,
                message: "Donation is not available"
            });
        }

        if (
            !donation.location ||
            typeof donation.location.latitude !== "number" ||
            typeof donation.location.longitude !== "number"
        ) {
            return res.status(400).json({
                success: false,
                message: "Donation location is missing"
            });
        }

        const ngos = await User.find({ role: "ngo" }).select("-password");

        const matches = ngos
            .filter(ngo => {
                if (
                    !ngo.location ||
                    typeof ngo.location.latitude !== "number" ||
                    typeof ngo.location.longitude !== "number"
                ) {
                    return false;
                }

                const foodMatch =
                    !ngo.foodPreferences ||
                    ngo.foodPreferences.length === 0 ||
                    ngo.foodPreferences.includes(donation.foodType);

                const capacityMatch =
                    ngo.capacityMeals >= donation.quantity;

                return foodMatch && capacityMatch;
            })
            .map(ngo => {
                const distance = calculateDistance(
                    donation.location.latitude,
                    donation.location.longitude,
                    ngo.location.latitude,
                    ngo.location.longitude
                );

                return {
                    ngo,
                    distance: Number(distance.toFixed(2))
                };
            })
            .filter(item =>
                item.distance <= (item.ngo.maxPickupDistanceKm || 20)
            )
            .sort((a, b) => a.distance - b.distance);

        res.json({
            success: true,
            totalMatches: matches.length,
            matches
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { findMatchingNGOs };