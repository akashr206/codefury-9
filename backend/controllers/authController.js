import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const loginWithGoogle = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: "No token provided" });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Find or create user
    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({ googleId, email, name, picture });
    }

    // Sign custom JWT
    const customJwt = jwt.sign(
      { userId: user._id, googleId, email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token: customJwt, user });
  } catch (error) {
    console.error("Google authentication error:", error);
    res.status(401).json({ error: "Invalid Google token" });
  }
};
