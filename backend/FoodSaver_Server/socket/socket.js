const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const initializeSocket = (server) => {

    const io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL,
            methods: ["GET", "POST"]
        }
    });

    // Authenticate socket connections
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.userId = decoded.id;
            socket.userRole = decoded.role;

            next();

        } catch (error) {
            next(new Error("Invalid authentication token"));
        }
    });

    // Handle user connections
    io.on("connection", (socket) => {

        console.log("User connected:", socket.userId);

        // Personal notification room
        socket.join(socket.userId);

        // NGO notification room
        if (socket.userRole === "ngo") {
            socket.join("ngo");

            console.log("NGO joined notification room");
        }

        // Handle disconnection
        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.userId);
        });

    });

    return io;
};

module.exports = initializeSocket;