import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { loginWithGoogle } from "./controllers/authController.js";
import { requireAuth } from "./middleware/authMiddleware.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(cookieParser());

// Database Connection
mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/codefury")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Routes
app.post("/auth/login", loginWithGoogle);

app.get("/api/me", requireAuth, (req, res) => {
  res.json({ message: "You are authenticated", user: req.user });
});

app.get("/", (req, res) => {
    res.send("Hello World!");
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
