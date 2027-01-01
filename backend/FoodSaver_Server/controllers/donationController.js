const Donation = require("../models/Donation");

// CREATE FOOD DONATION
const createDonation = async (req, res) => {
    try {
        const {
            foodName,
            foodType,
            quantity,
            quantityUnit,
            preparationTime,
            expiryTime,
            storageConditions,
            pickupAddress,
            location
        } = req.body;

        if (
            !foodName || !foodType || !quantity ||
            !preparationTime || !expiryTime ||
            !storageConditions || !pickupAddress
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required food details"
            });
        }

        if (new Date(expiryTime) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Expiry time must be in the future"
            });
        }

        if (new Date(preparationTime) > new Date()) {
            return res.status(400).json({
                success: false,
                message: "Preparation time cannot be in the future"
            });
        }

        const donation = await Donation.create({
            donor: req.user._id,
            foodName,
            foodType,
            quantity,
            quantityUnit,
            preparationTime,
            expiryTime,
            storageConditions,
            pickupAddress,
            location
        });
        // Send real-time notifications to NGOs
const io = req.app.get("io");

if (io) {
    io.to("ngo").emit("newDonation", {
        message: "A new food donation is available!",
        donationId: donation._id,
        foodName: donation.foodName,
        quantity: donation.quantity,
        pickupAddress: donation.pickupAddress
    });
}

        res.status(201).json({
            success: true,
            message: "Food donation created successfully!",
            donation
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET AVAILABLE DONATIONS
const getAvailableDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            status: "available",
            expiryTime: { $gt: new Date() }
        })
        .populate("donor", "name phone")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET DONOR'S OWN DONATIONS
const getMyDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            donor: req.user._id
        }).sort({ createdAt: -1 });

        const totalDonations = donations.length;

        const completedDonations = donations.filter(
            donation => donation.status === "collected"
        ).length;

        const mealsShared = donations
            .filter(
                donation =>
                    donation.status === "collected" &&
                    donation.quantityUnit === "meals"
            )
            .reduce(
                (total, donation) => total + donation.quantity,
                0
            );

        res.status(200).json({
            success: true,
            totalDonations,
            completedDonations,
            mealsShared,
            donations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createDonation,
    getAvailableDonations,
    getMyDonations
};