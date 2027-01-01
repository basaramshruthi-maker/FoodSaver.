const User = require("../models/User");
const Donation = require("../models/Donation");
const calculateDistance = require("../utils/distanceCalculator");

const hasCoords = l => typeof l?.latitude === "number" && typeof l?.longitude === "number";
const words = t => (t || "").toLowerCase().match(/[a-z]{4,}/g) || [];

// Returns null when the NGO is unsuitable for this donation
const score = (donation, ngo) => {
    const hours = (donation.expiryTime - Date.now()) / 36e5;
    if (donation.status !== "available" || hours <= 0) return null;
    const prefs = (ngo.foodPreferences || []).map(p => p.toLowerCase());
    if (prefs.length && !prefs.includes(donation.foodType.toLowerCase())) return null;
    const countable = ["meals", "plates"].includes(donation.quantityUnit);
    if (countable && donation.quantity > ngo.capacityMeals) return null;

    let points = prefs.length ? 30 : 15, distance = null;
    const reasons = [prefs.length ? "Food type preferred" : "No food restriction listed",
        countable ? "Within capacity" : "Capacity not comparable for this unit"];
    if (hasCoords(donation.location) && hasCoords(ngo.location)) {
        distance = Number(calculateDistance(donation.location.latitude, donation.location.longitude,
            ngo.location.latitude, ngo.location.longitude).toFixed(2));
        const max = ngo.maxPickupDistanceKm || 20;
        if (distance > max) return null;
        points += 50 * (1 - distance / max);
        reasons.push(`${distance} km away (straight line)`);
    } else {
        const area = new Set(words([ngo.address, ...(ngo.ngoDetails?.operatingAreas || [])].join(" ")));
        const common = words(donation.pickupAddress).find(w => area.has(w));
        if (common) points += 20;
        reasons.push(common ? `Approximate: addresses share "${common}"` : "Distance unknown");
    }
    points += hours <= 6 ? 20 : 10;
    reasons.push(`Expires in ${hours < 1 ? "under 1" : Math.floor(hours)} h`);
    return { score: Math.round(points), distance, reason: reasons.join(" · ") };
};

// Donor (own donation) or admin: ranked NGOs
const findMatchingNGOs = async (req, res) => {
    try {
        const donation = await Donation.findById(req.params.donationId);
        if (!donation || (req.user.role === "donor" && String(donation.donor) !== String(req.user._id))) {
            return res.status(404).json({ success: false, message: "Donation not found" });
        }
        const ngos = await User.find({ role: "ngo", verificationStatus: "approved" });
        const matches = ngos.map(n => {
            const m = score(donation, n);
            return m && { ngo: { _id: n._id, name: n.name, phone: n.phone }, ...m };
        }).filter(Boolean).sort((a, b) => b.score - a.score);
        res.json({ success: true, totalMatches: matches.length, matches });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// NGO: ranked available donations
const findMyMatches = async (req, res) => {
    try {
        const donations = await Donation.find({ status: "available", expiryTime: { $gt: new Date() } });
        const matches = donations.map(d => {
            const m = score(d, req.user);
            return m && { donationId: d._id, ...m };
        }).filter(Boolean).sort((a, b) => b.score - a.score);
        res.json({ success: true, matches });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { findMatchingNGOs, findMyMatches };
