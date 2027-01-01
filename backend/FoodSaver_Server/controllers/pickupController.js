
const Donation = require("../models/Donation");
const Pickup = require("../models/Pickup");
const crypto = require("crypto");

// ACCEPT DONATION
const acceptDonation = async (req, res) => {
    try {
        // Give the NGO 60 minutes to complete pickup
        const pickupDeadline = new Date(Date.now() + 60 * 60 * 1000);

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

// INITIATE PICKUP AND GENERATE DONOR OTP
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

        // OTP is NOT returned to the NGO
        res.json({
            success: true,
            message: "Pickup initiated! Ask the donor for the OTP."
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// VERIFY DONOR OTP
const verifyPickupOTP = async (req, res) => {
    try {
        const { otp } = req.body;

        if (!otp) {
            return res.status(400).json({
                success: false,
                message: "Please enter the OTP"
            });
        }

        const pickup = await Pickup.findOne({
            _id: req.params.pickupId,
            ngo: req.user._id,
            status: "pickup_initiated"
        });

        if (!pickup) {
            return res.status(404).json({
                success: false,
                message: "Pickup not found"
            });
        }

        if (pickup.pickupDeadline < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Pickup deadline expired"
            });
        }

        if (pickup.otp !== otp) {
            return res.status(400).json({
                success: false,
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

// GET NGO'S ACCEPTED DONATIONS
const getMyPickups = async (req, res) => {
    try {
        const pickups = await Pickup.find({
            ngo: req.user._id
        })
        .select("-otp")
        .populate({
            path: "donation",
            populate: {
                path: "donor",
                select: "name phone"
            }
        })
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pickups.length,
            pickups
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET DONOR'S PICKUPS AND OTP
const getDonorPickups = async (req, res) => {
    try {
        const donations = await Donation.find({
            donor: req.user._id
        }).select("_id");

        const donationIds = donations.map(donation => donation._id);

        const pickups = await Pickup.find({
            donation: { $in: donationIds }
        })
        .populate({
            path: "donation",
            select: "foodName quantity quantityUnit pickupAddress status"
        })
        .populate({
            path: "ngo",
            select: "name phone"
        })
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pickups.length,
            pickups
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    acceptDonation,
    initiatePickup,
    verifyPickupOTP,
    getMyPickups,
    getDonorPickups
};
