const Complaint = require("../models/Complaint");
const Donation = require("../models/Donation");

// NGO REPORTS A FOOD COMPLAINT
const createComplaint = async (req, res) => {
    try {
        const { donationId, reason, description } = req.body;

        if (!donationId || !reason) {
            return res.status(400).json({
                success: false,
                message: "Donation ID and complaint reason are required"
            });
        }

        const donation = await Donation.findById(donationId);

        if (!donation || donation.acceptedBy?.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot report this donation"
            });
        }

        const photos = req.files
            ? req.files.map(file => file.path)
            : [];

        const complaint = await Complaint.create({
            donation: donationId,
            ngo: req.user._id,
            reason,
            description,
            photos
        });

        res.status(201).json({
            success: true,
            message: "Complaint submitted successfully!",
            complaint
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ADMIN VIEWS COMPLAINTS
const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate("donation")
            .populate("ngo", "name email");

        res.json({
            success: true,
            complaints
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ ngo: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateComplaint = async (req, res) => {
    try {
        const { status, adminRemarks } = req.body;
        if (!["reviewed", "resolved", "rejected"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }
        const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status, adminRemarks }, { new: true });
        if (!complaint) return res.status(404).json({ success: false, message: "Complaint not found" });
        res.json({ success: true, complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getMyComplaints,
    updateComplaint,
    createComplaint,
    getComplaints
};