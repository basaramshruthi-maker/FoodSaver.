const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");

// CONFIG
const connectDB = require("./config/db");

// ROUTES
const authRoutes = require("./routes/authRoutes");
const donationRoutes = require("./routes/donationRoutes");
const pickupRoutes = require("./routes/pickupRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const impactRoutes = require("./routes/impactRoutes");
const matchingRoutes = require("./routes/matchingRoutes");
const verificationRoutes = require("./routes/verificationRoutes");
const adminVerificationRoutes = require("./routes/adminVerificationRoutes");

// JOBS
const startPickupJob = require("./jobs/pickupJob");

// SOCKET.IO
const initializeSocket = require("./socket/socket");

// ENVIRONMENT VARIABLES
dotenv.config();

// EXPRESS APP
const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://20.20.22.17:5173"
  ]
}));

app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);

app.use("/api/donations", donationRoutes);

app.use("/api/pickups", pickupRoutes);

app.use("/api/complaints", complaintRoutes);

app.use("/api/impact", impactRoutes);

app.use("/api/matching", matchingRoutes);

// VERIFICATION ROUTES
app.use("/api/verification", verificationRoutes);

app.use("/api/admin/verification", adminVerificationRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
    res.send("Welcome to FoodSaver Backend!");
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "FoodSaver API is running!"
    });
});

// CREATE HTTP SERVER
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// INITIALIZE SOCKET.IO
const io = initializeSocket(server);

app.set("io", io);

// START DATABASE AND SERVER
const startServer = async () => {
    try {
        await connectDB();

        startPickupJob();

        server.listen(PORT, () => {
            console.log(`FoodSaver server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();