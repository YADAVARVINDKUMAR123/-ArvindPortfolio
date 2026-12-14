
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

// Check required environment variables
if (!process.env.ADMIN_EMAIL ||
    !process.env.ADMIN_PASSWORD ||
    !process.env.JWT_SECRET) {
    throw new Error("Missing admin environment variables in .env");
}

// Middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "../frontend")));

// MongoDB connection (configure MONGODB_URI in your environment)
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/arvind_portfolio")
    .then(() => console.log("MongoDB connected successfully!"))
    .catch((error) => console.error("MongoDB error:", error));

// Contact Schema
const contactSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        message: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

const Contact = mongoose.model("Contact", contactSchema);

// API health endpoint (the root path serves the portfolio frontend).
app.get("/api", (req, res) => {
    res.json({ success: true, message: "Arvind Portfolio API is running." });
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Backend API is working!"
    });
});

// Public Contact API
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof message !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !message.trim() ||
            name.trim().length > 100 ||
            email.trim().length > 254 ||
            message.trim().length > 5000 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields correctly."
            });
        }

        const newContact = await Contact.create({
            name: name.trim(),
            email: email.trim(),
            message: message.trim()
        });

        res.status(201).json({
            success: true,
            message: "Your message has been saved successfully!"
        });

    } catch (error) {
        console.error("Contact error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to save your message."
        });
    }
});

// Admin Login API
app.post("/api/admin/login", (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        email !== process.env.ADMIN_EMAIL ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password."
        });
    }

    const token = jwt.sign(
        { role: "admin", email: process.env.ADMIN_EMAIL },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.json({
        success: true,
        message: "Admin login successful!",
        token
    });
});

// Admin Authentication Middleware
function verifyAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please log in."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        req.admin = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session."
        });
    }
}

// Protected API: Get All Contact Messages
app.get("/api/admin/messages", verifyAdmin, async (req, res) => {
    try {
        const messages = await Contact.find()
            .sort({ createdAt: -1 })
            .lean();

        res.json({
            success: true,
            total: messages.length,
            messages
        });

    } catch (error) {
        console.error("Admin messages error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch messages."
        });
    }
});

// Delete Contact Message API (Admin Only)
app.delete("/api/admin/messages/:id", verifyAdmin, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID."
            });
        }

        const deletedMessage = await Contact.findByIdAndDelete(
            req.params.id
        );

        if (!deletedMessage) {
            return res.status(404).json({
                success: false,
                message: "Message not found."
            });
        }

        res.json({
            success: true,
            message: "Message deleted successfully!"
        });

    } catch (error) {
        console.error("Delete message error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete message."
        });
    }
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
