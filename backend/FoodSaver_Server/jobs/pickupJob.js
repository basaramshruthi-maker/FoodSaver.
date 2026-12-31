const cron = require("node-cron");
const Pickup = require("../models/Pickup");
const Donation = require("../models/Donation");

const startPickupJob = () => {

    cron.schedule("* * * * *", async () => {
        try {
            const expiredPickups = await Pickup.find({
                status: "accepted",
                pickupDeadline: { $lt: new Date() }
            });

            for (const pickup of expiredPickups) {

                await Pickup.findByIdAndUpdate(pickup._id, {
                    status: "released"
                });

                await Donation.findOneAndUpdate(
                    {
                        _id: pickup.donation,
                        status: "reserved",
                        acceptedBy: pickup.ngo
                    },
                    {
                        status: "available",
                        acceptedBy: null
                    }
                );

                console.log("Expired reservation released:", pickup._id);
            }

        } catch (error) {
            console.error("Pickup job error:", error.message);
        }
    });

};

module.exports = startPickupJob;