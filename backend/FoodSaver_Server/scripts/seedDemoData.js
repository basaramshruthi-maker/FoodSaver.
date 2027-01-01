
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Donation = require("../models/Donation");

dotenv.config();

const seedDemoData = async () => {
    try {
        if (!process.env.DEMO_PASSWORD) {
            throw new Error("Please add DEMO_PASSWORD to your .env file first.");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected!");

        const hashedPassword = await bcrypt.hash(
            process.env.DEMO_PASSWORD,
            12
        );

        // CREATE DEMO DONOR
        let donor = await User.findOne({
            email: "demo.donor@foodsaver.test"
        });

        if (!donor) {
            donor = await User.create({
                name: "Demo Food Donor",
                email: "demo.donor@foodsaver.test",
                password: hashedPassword,
                phone: "9000000001",
                role: "donor",
                address: "Hyderabad, Telangana, India",
                verificationStatus: "approved",
                isVerified: true,
                businessDetails: {
                    businessName: "FoodSaver Demo Kitchen",
                    businessType: "Restaurant",
                    businessAddress: "Hyderabad, Telangana, India",
                    contactPerson: "Demo Donor"
                }
            });
            console.log("Demo donor created!");
        } else {
            console.log("Demo donor already exists. Keeping existing account.");
        }

        // CREATE DEMO NGO
        let ngo = await User.findOne({
            email: "demo.ngo@foodsaver.test"
        });

        if (!ngo) {
            ngo = await User.create({
                name: "Demo NGO",
                email: "demo.ngo@foodsaver.test",
                password: hashedPassword,
                phone: "9000000002",
                role: "ngo",
                address: "Hyderabad, Telangana, India",
                verificationStatus: "approved",
                isVerified: true,
                capacityMeals: 500,
                maxPickupDistanceKm: 30,
                ngoDetails: {
                    organizationName: "FoodSaver Demo Foundation",
                    contactPerson: "Demo NGO",
                    operatingAreas: [
                        "Kukatpally",
                        "Madhapur",
                        "Gachibowli",
                        "Miyapur"
                    ]
                }
            });
            console.log("Demo NGO created!");
        } else {
            console.log("Demo NGO already exists. Keeping existing account.");
        }

        // SAMPLE FOOD DONATIONS
        const sampleDonations = [
            {
                foodName: "Fresh Vegetable Biryani",
                foodType: "Cooked Meals",
                quantity: 40,
                pickupAddress: "Demo pickup point, Kukatpally, Hyderabad"
            },
            {
                foodName: "Chapati and Dal",
                foodType: "Cooked Meals",
                quantity: 30,
                pickupAddress: "Demo pickup point, Madhapur, Hyderabad"
            },
            {
                foodName: "Fresh Idli and Sambar",
                foodType: "Cooked Meals",
                quantity: 50,
                pickupAddress: "Demo pickup point, Ameerpet, Hyderabad"
            },
            {
                foodName: "Vegetable Rice",
                foodType: "Cooked Meals",
                quantity: 25,
                pickupAddress: "Demo pickup point, Gachibowli, Hyderabad"
            },
            {
                foodName: "Fresh Bread and Buns",
                foodType: "Bakery",
                quantity: 60,
                quantityUnit: "pieces",
                pickupAddress: "Demo pickup point, Kondapur, Hyderabad"
            },
            {
                foodName: "Lemon Rice",
                foodType: "Cooked Meals",
                quantity: 35,
                pickupAddress: "Demo pickup point, Miyapur, Hyderabad"
            }
        ];

        let addedCount = 0;

        for (const item of sampleDonations) {
            const existing = await Donation.findOne({
                donor: donor._id,
                foodName: item.foodName,
                pickupAddress: item.pickupAddress
            });

            if (existing) {
                console.log(`Already exists: ${item.foodName}`);
                continue;
            }

            await Donation.create({
                donor: donor._id,
                foodName: item.foodName,
                foodType: item.foodType,
                quantity: item.quantity,
                quantityUnit: item.quantityUnit || "meals",
                preparationTime: new Date(Date.now() - 60 * 60 * 1000),
                expiryTime: new Date(Date.now() + 8 * 60 * 60 * 1000),
                storageConditions: "Stored safely in clean, covered food containers.",
                pickupAddress: item.pickupAddress,
                status: "available"
            });

            addedCount++;
            console.log(`Added: ${item.foodName}`);
        }

        console.log("\nDemo data setup completed!");
        console.log("Demo donor: demo.donor@foodsaver.test");
        console.log("Demo NGO: demo.ngo@foodsaver.test");
        console.log("New donations added:", addedCount);

    } catch (error) {
        console.error("Demo data setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedDemoData();
