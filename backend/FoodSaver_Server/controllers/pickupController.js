const Donation = require("../models/Donation");
const Pickup = require("../models/Pickup");
const crypto = require("crypto");

// ACCEPT DONATION
const acceptDonation = async (req, res) => {
    try {
        const pickupDeadline = new Date(Date.now() + 10 * 60 * 1000);

        const donation = await Donation.findOneAndUpdate(
            {
                _id: req.params.donationId,
                status: "available",
                expiryTime: { $gt: new Date() }
            },
            {
                status: "reserved",
                acceptedBy: req.user._id
            },
            { new: true }
        );

        if (!donation) {
            return res.status(400).json({
                success: false,
                message: "Donation is no longer available"
            });
        }

        const pickup = await Pickup.create({
            donation: donation._id,
            ngo: req.user._id,
            pickupDeadline
        });

        res.status(201).json({
            success: true,
            message: "Donation accepted!",
            pickup
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// INITIATE PICKUP
const initiatePickup = async (req, res) => {
    try {
        const pickup = await Pickup.findOne({
            _id: req.params.pickupId,
            ngo: req.user._id,
            status: "accepted"
        });

        if (!pickup) {
            return res.status(404).json({
                message: "Pickup not found"
            });
        }

        if (pickup.pickupDeadline < new Date()) {
            return res.status(400).json({
                message: "Pickup deadline expired"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        pickup.status = "pickup_initiated";
        pickup.otp = otp;

        await pickup.save();

        res.json({
            success: true,
            message: "Pickup initiated!",
            otp
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// VERIFY OTP
const verifyPickupOTP = async (req, res) => {
    try {
        const { otp } = req.body;

        const pickup = await Pickup.findOne({
            _id: req.params.pickupId,
            ngo: req.user._id,
            status: "pickup_initiated"
        });

        if (!pickup) {
            return res.status(404).json({
                message: "Pickup not found"
            });
        }

        if (pickup.otp !== otp) {
            return res.status(400).json({
                message: "Incorrect OTP"
            });
        }

        pickup.status = "collected";
        pickup.verified = true;
        pickup.otp = undefined;

        await pickup.save();

        await Donation.findByIdAndUpdate(pickup.donation, {
            status: "collected"
        });

        res.json({
            success: true,
            message: "Food handover verified successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    acceptDonation,
    initiatePickup,
    verifyPickupOTP
};